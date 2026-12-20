package com.api.apos.aplication.health;

import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.api.apos.aplication.health.dto.HealthResponse;
import com.api.apos.helpers.ApiResponseWrapper;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/health")
    public ResponseEntity<ApiResponseWrapper<HealthResponse>> health() {
        boolean databaseUp = isDatabaseUp();
        HealthResponse response = HealthResponse.builder()
                .status(databaseUp ? "UP" : "DOWN")
                .database(databaseUp ? "UP" : "DOWN")
                .timestamp(Instant.now())
                .build();

        if (!databaseUp) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponseWrapper<>(false, response, "Servicio no disponible", "HEALTH_DOWN"));
        }

        return ResponseEntity.ok(ApiResponseWrapper.success(response));
    }

    private boolean isDatabaseUp() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
