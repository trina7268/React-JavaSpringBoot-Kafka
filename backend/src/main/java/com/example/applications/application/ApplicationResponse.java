package com.example.applications.application;

public record ApplicationResponse(Long id, String name, String description) {
    public static ApplicationResponse from(ApplicationEntity entity) {
        return new ApplicationResponse(entity.getId(), entity.getName(), entity.getDescription());
    }
}
