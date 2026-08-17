package com.daocuong.campuslostfound.common.config;

import com.daocuong.campuslostfound.common.response.ApiResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.web.servlet.function.RequestPredicates.GET;
import static org.springframework.web.servlet.function.RouterFunctions.route;

@Configuration
public class HealthEndpointConfig {

    @Bean
    RouterFunction<ServerResponse> healthRoute() {
        return route(GET("/api/health"), request -> ServerResponse.ok()
                .body(ApiResponse.success("Campus Lost & Found backend is running")));
    }
}
