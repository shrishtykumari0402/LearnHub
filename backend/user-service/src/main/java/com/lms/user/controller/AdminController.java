package com.lms.user.controller;

import java.util.List;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.DeleteMapping;

import com.lms.user.service.UserService;
import com.lms.user.dto.UserResponse;
import com.lms.user.dto.TrainerRequest;
import com.lms.user.dto.UpdateTrainerRequest;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    // View All Users

    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {

        return userService.getAllUsers();
    }

    // Create Trainer

    @PostMapping("/trainers")
    public UserResponse createTrainer(@RequestBody TrainerRequest request) {

        return userService.createTrainer(request);
    }

    // View All Trainers

    @GetMapping("/trainers")
    public List<UserResponse> getAllTrainers() {

        return userService.getAllTrainers();
    }

    // View All Students

    @GetMapping("/students")
    public List<UserResponse> getAllStudents() {

        return userService.getAllStudents();
    }

    // Update Trainer

    @PutMapping("/trainers/{id}")
    public UserResponse updateTrainer(@PathVariable("id") Integer id,
            @RequestBody UpdateTrainerRequest request) {

        return userService.updateTrainer(id, request);
    }

    // Delete Trainer

    @DeleteMapping("/trainers/{id}")
    public String deleteTrainer(@PathVariable("id") Integer id) {

        return userService.deleteTrainer(id);
    }
 // Get Trainer By ID

    @GetMapping("/trainers/{id}")
    public UserResponse getTrainerById(@PathVariable Integer id) {

        return userService.getTrainerById(id);
    }
}