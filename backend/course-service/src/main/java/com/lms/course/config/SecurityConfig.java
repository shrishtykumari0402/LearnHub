package com.lms.course.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationConverter converter) throws Exception {

        http.csrf(csrf -> csrf.disable());

        http.sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth

                .requestMatchers(HttpMethod.POST, "/api/courses")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/courses")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.GET, "/api/courses/{id}")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT, "/api/courses/{id}")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.DELETE, "/api/courses/{id}")
                .hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT,
                        "/api/courses/{id}/assign-trainer")
                .hasRole("ADMIN")
                
                .requestMatchers(HttpMethod.PUT,
                        "/api/courses/{id}/status/{status}")
                .hasRole("ADMIN")
                
                .requestMatchers(HttpMethod.GET,
                        "/api/courses/trainer/assigned")
                .hasRole("TRAINER")

                .requestMatchers(HttpMethod.GET,
                        "/api/courses/student/available")
                .hasRole("STUDENT")
                
             // Trainer - Lesson Management

                .requestMatchers(HttpMethod.POST,
                        "/api/lessons/course/{courseId}")
                .hasRole("TRAINER")

                .requestMatchers(HttpMethod.GET,
                        "/api/lessons/course/{courseId}")
                .hasRole("TRAINER")

                .requestMatchers(HttpMethod.PUT,
                        "/api/lessons/{lessonId}")
                .hasRole("TRAINER")

                .requestMatchers(HttpMethod.DELETE,
                        "/api/lessons/{lessonId}")
                .hasRole("TRAINER")
                
                .requestMatchers(HttpMethod.GET,
                        "/api/courses/admin/statistics")
                .hasRole("ADMIN")
                
             // Student - View Enrolled Course Lessons

                .requestMatchers(HttpMethod.GET,
                        "/api/lessons/student/course/{courseId}")
                .hasRole("STUDENT")
                
                .anyRequest().denyAll()
        );

        http.oauth2ResourceServer(oauth -> oauth
                .jwt(jwt -> jwt.jwtAuthenticationConverter(converter)));

        return http.build();
    }
}