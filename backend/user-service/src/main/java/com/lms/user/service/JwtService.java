package com.lms.user.service;

import java.time.Instant;

import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;

import com.lms.user.entity.User;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;

    public JwtService(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    public String generateToken(User user) {

        String email = user.getEmail();
        Integer id = user.getId();
        String role = user.getRole();

        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(3600);

        JwtClaimsSet.Builder builder = JwtClaimsSet.builder();

        builder.subject(email);
        builder.claim("id", id);
        builder.claim("role", role);
        builder.issuedAt(now);
        builder.expiresAt(expiry);

        JwtClaimsSet claims = builder.build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        JwtEncoderParameters parameters =
                JwtEncoderParameters.from(header, claims);

        String token = jwtEncoder.encode(parameters).getTokenValue();

        return token;
    }
}