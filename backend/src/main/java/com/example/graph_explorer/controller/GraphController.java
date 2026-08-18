package com.example.graph_explorer.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.graph_explorer.service.GraphQueryService;

@RestController
@RequestMapping("/api")
public class GraphController {

    private final GraphQueryService graphQueryService;

    public GraphController(GraphQueryService graphQueryService) {
        this.graphQueryService = graphQueryService;
    }

    @GetMapping("/applications/{applicationId}/dependencies")
    public List<Map<String, Object>> getApplicationDependencies(
            @PathVariable String applicationId) {

        return graphQueryService.findApplicationDependencies(applicationId);
    }
    
    
    @GetMapping("/applications")
    public List<Map<String, Object>> getApplications() {
        return graphQueryService.findAllApplications();
    }
    
    @GetMapping("/services/{serviceId}/affected")
    public List<Map<String, Object>> getAffectedServices(
            @PathVariable String serviceId) {

        return graphQueryService.findAffectedServices(serviceId);
    }
    
    
    
}