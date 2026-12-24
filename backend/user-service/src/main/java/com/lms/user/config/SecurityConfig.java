package com.lms.user.config;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationConverter jwtConverter;

    public SecurityConfig(JwtAuthenticationConverter jwtConverter) {
        this.jwtConverter = jwtConverter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable());

        http.sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> {

            // Allow internal error dispatches
            auth.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();

            auth.requestMatchers("/auth/register", "/auth/login",
                    "/auth/forgot-password", "/auth/verify-otp",
                    "/auth/reset-password").permitAll();

            auth.requestMatchers("/admin/**").hasRole("ADMIN");

            auth.requestMatchers("/trainer/**").hasRole("TRAINER");

            auth.requestMatchers("/student/**").hasRole("STUDENT");

            auth.anyRequest().authenticated();
        });

        http.oauth2ResourceServer(oauth -> oauth.jwt(jwt ->
                jwt.jwtAuthenticationConverter(jwtConverter)));

        return http.build();
    }
}