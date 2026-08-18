package com.example.graph_explorer;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

@Component
public class SeedDataLoader implements CommandLineRunner {

    private final Driver driver;

    public SeedDataLoader(Driver driver) {
        this.driver = driver;
    }

    @Override
    public void run(String... args) throws Exception {
    	

    	

        ClassPathResource resource =
                new ClassPathResource("cypher/seed.cypher");

        try (InputStream inputStream = resource.getInputStream()) {

            String script = new String(
                    inputStream.readAllBytes(),
                    StandardCharsets.UTF_8
            );

            String[] statements = script.split(";");

            try (Session session = driver.session()) {

                for (String statement : statements) {

                    String cypher = statement.trim();

                    if (!cypher.isEmpty()) {
                        session.run(cypher).consume();
                    }
                }
            }
        }

        
    }
}