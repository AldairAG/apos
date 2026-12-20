package com.api.apos.aplication.health.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiVersionResponse {

    private String name;
    private String version;
    private String apiVersion;
}
