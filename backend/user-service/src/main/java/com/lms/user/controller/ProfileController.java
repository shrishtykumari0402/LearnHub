package com.lms.user.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import com.lms.user.service.UserService;
import com.lms.user.dto.UserResponse;
import com.lms.user.dto.UpdateProfileRequest;

@RestController
@RequestMapping("/profile")
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    // View User Profile

    @GetMapping
    public UserResponse getProfile(@AuthenticationPrincipal Jwt jwt) {

        Number userId = jwt.getClaim("id");

        Integer id = userId.intValue();

        return userService.getProfile(id);
    }

    // Update User Profile

    @PutMapping
    public UserResponse updateProfile(@AuthenticationPrincipal Jwt jwt,
            @RequestBody UpdateProfileRequest request) {

        Number userId = jwt.getClaim("id");

        Integer id = userId.intValue();

        return userService.updateProfile(id, request);
    }
}