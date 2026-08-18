package com.example.graph_explorer.service;

import java.util.List;
import java.util.Map;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Record;
import org.neo4j.driver.Session;
import org.springframework.stereotype.Service;

@Service
public class GraphQueryService {

    private final Driver driver;

    public GraphQueryService(Driver driver) {
        this.driver = driver;
    }
    
    public List<Map<String, Object>> findApplicationDependencies(
            String applicationId) {

        String cypher = """
                MATCH (a:Application {id: $applicationId})
                      -[:USES]->
                      (s:Service)
                      -[:DEPENDS_ON*1..4]->
                      (d:Service)

                RETURN a.name AS application,
                       s.name AS service,
                       d.name AS dependency
                """;

        try (Session session = driver.session()) {

            return session.run(
                    cypher,
                    org.neo4j.driver.Values.parameters(
                            "applicationId", applicationId
                    )
            ).list(Record::asMap);
        }
    }
    
    



    
    public List<Map<String, Object>> findAllApplications() {

        String cypher = """
                MATCH (a:Application)
                RETURN a.id AS id,
                       a.name AS name,
                       a.criticality AS criticality,
                       a.environment AS environment
                ORDER BY a.name
                """;

        try (Session session = driver.session()) {

            return session.run(cypher)
                    .list(Record::asMap);
        }
    }
    
    
    public List<Map<String, Object>> findAffectedServices(
            String serviceId) {

        String cypher = """
                MATCH (s:Service {id: $serviceId})
                      -[:DEPENDS_ON*1..4]->
                      (affected:Service)
                RETURN s.name AS service,
                       affected.name AS affectedService
                ORDER BY affected.name
                """;

        try (Session session = driver.session()) {

            return session.run(
                    cypher,
                    org.neo4j.driver.Values.parameters(
                            "serviceId", serviceId
                    )
            ).list(Record::asMap);
        }
    }
    
    
}