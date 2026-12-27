package com.ecommerce.multivendor.config;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {

    @Value("${FRONTEND_URL:}")
    private String frontendUrl;

    @Bean
    WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                List<String> allowedPatterns = new ArrayList<>();
                
                // Local development origins
                allowedPatterns.add("http://localhost:[*]");
                allowedPatterns.add("http://127.0.0.1:[*]");
                allowedPatterns.add("http://localhost:3000");
                allowedPatterns.add("http://localhost:5173");
                allowedPatterns.add("http://127.0.0.1:3000");
                allowedPatterns.add("http://127.0.0.1:5173");

                // Safe Vercel deployment domain pattern
                allowedPatterns.add("https://*.vercel.app");

                // Deployed frontend URL from environment variable if provided
                if (frontendUrl != null && !frontendUrl.isBlank()) {
                    allowedPatterns.add(frontendUrl.trim());
                }

                registry.addMapping("/**")
                        .allowedOriginPatterns(allowedPatterns.toArray(new String[0]))
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}