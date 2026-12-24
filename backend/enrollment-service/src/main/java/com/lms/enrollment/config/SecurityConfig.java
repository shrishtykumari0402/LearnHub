package com.lms.enrollment.config;

import jakarta.servlet.DispatcherType;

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

                .dispatcherTypeMatchers(DispatcherType.ERROR)
                .permitAll()

                // Student - Enroll in Course

                .requestMatchers(HttpMethod.POST,
                        "/api/enrollments")
                .hasRole("STUDENT")

                // Student - View My Courses

                .requestMatchers(HttpMethod.GET,
                        "/api/enrollments/my-courses")
                .hasRole("STUDENT")

                // Trainer - View Enrolled Students

                .requestMatchers(HttpMethod.GET,
                        "/api/enrollments/trainer/course/{courseId}")
                .hasRole("TRAINER")

                // Admin - View All Enrollments

                .requestMatchers(HttpMethod.GET,
                        "/api/enrollments")
                .hasRole("ADMIN")

                // Admin - View Enrollment By ID

                .requestMatchers(HttpMethod.GET,
                        "/api/enrollments/{id}")
                .hasRole("ADMIN")

                // Admin - Update Enrollment Status

                .requestMatchers(HttpMethod.PUT,
                        "/api/enrollments/{id}/status/{status}")
                .hasRole("ADMIN")

                // Student - Mark Lesson Completed

                .requestMatchers(HttpMethod.POST,
                        "/api/progress/course/{courseId}/lesson/{lessonId}")
                .hasRole("STUDENT")

                // Student - View Learning Progress

                .requestMatchers(HttpMethod.GET,
                        "/api/progress/course/{courseId}")
                .hasRole("STUDENT")

                .anyRequest().denyAll()
        );

        http.oauth2ResourceServer(oauth -> oauth
                .jwt(jwt -> jwt.jwtAuthenticationConverter(converter)));

        return http.build();
    }
}