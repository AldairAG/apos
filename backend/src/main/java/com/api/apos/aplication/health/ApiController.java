package com.api.apos.aplication.health;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.health.dto.ApiVersionResponse;
import com.api.apos.helpers.ApiResponseWrapper;

@RestController
@RequestMapping("/api")
public class ApiController {

    @Value("${spring.application.name:apos}")
    private String appName;

    @Value("${app.version:0.0.1}")
    private String version;

    @Value("${app.api.version:v1}")
    private String apiVersion;

    @GetMapping("/version")
    public ResponseEntity<ApiResponseWrapper<ApiVersionResponse>> version() {
        ApiVersionResponse response = ApiVersionResponse.builder()
                .name(appName)
                .version(version)
                .apiVersion(apiVersion)
                .build();
        return ResponseEntity.ok(ApiResponseWrapper.success(response));
    }
}
