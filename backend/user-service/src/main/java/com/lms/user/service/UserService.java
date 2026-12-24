package com.lms.user.service;

import java.util.List;
import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestClientException;

import com.lms.user.entity.User;
import com.lms.user.repository.UserRepository;
import com.lms.user.dto.RegisterRequest;
import com.lms.user.dto.LoginRequest;
import com.lms.user.dto.UserResponse;
import com.lms.user.dto.LoginResponse;
import com.lms.user.dto.TrainerRequest;
import com.lms.user.dto.UpdateTrainerRequest;
import com.lms.user.dto.UpdateProfileRequest;

@Service
public class UserService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    private final NotificationClient notificationClient;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, NotificationClient notificationClient) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationClient = notificationClient;
    }

    // Student Registration
    public UserResponse register(RegisterRequest request) {

        if (request.getName() == null || request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (request.getEmail() == null ||
                !request.getEmail().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid email");
        }

        if (request.getPassword() == null ||
                request.getPassword().length() < 8 ||
                request.getPassword().getBytes(
                        java.nio.charset.StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid password length");
        }

        if (userRepository.existsByEmail(request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("STUDENT");

        user = userRepository.save(user);

        // Send welcome email
        try {

            notificationClient.sendWelcomeEmail(
                    user.getName(), user.getEmail());

        } catch (RestClientException | IllegalStateException e) {

        	System.err.println("Welcome email could not be sent: "
        	        + e.getMessage());
        	e.printStackTrace();
        }

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // User Login
    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail());

        if (user == null || request.getPassword() == null ||
                !passwordEncoder.matches(request.getPassword(),
                        user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtService.generateToken(user);

        LoginResponse response = new LoginResponse();

        response.setToken(token);
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // Admin - View All Users
    public List<UserResponse> getAllUsers() {

        List<User> users = userRepository.findAll();

        List<UserResponse> responses = new ArrayList<>();

        for (User user : users) {

            UserResponse response = new UserResponse();

            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setRole(user.getRole());

            responses.add(response);
        }

        return responses;
    }

    // Admin - Create Trainer
    public UserResponse createTrainer(TrainerRequest request) {

        if (request.getName() == null || request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (request.getEmail() == null ||
                !request.getEmail().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid email");
        }

        if (request.getPassword() == null ||
                request.getPassword().length() < 8 ||
                request.getPassword().getBytes(
                        java.nio.charset.StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid password length");
        }

        if (userRepository.existsByEmail(request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("TRAINER");

        user = userRepository.save(user);

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // Admin - View All Trainers
    public List<UserResponse> getAllTrainers() {

        List<User> users = userRepository.findByRole("TRAINER");

        List<UserResponse> responses = new ArrayList<>();

        for (User user : users) {

            UserResponse response = new UserResponse();

            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setRole(user.getRole());

            responses.add(response);
        }

        return responses;
    }

    // Admin - View All Students
    public List<UserResponse> getAllStudents() {

        List<User> users = userRepository.findByRole("STUDENT");

        List<UserResponse> responses = new ArrayList<>();

        for (User user : users) {

            UserResponse response = new UserResponse();

            response.setId(user.getId());
            response.setName(user.getName());
            response.setEmail(user.getEmail());
            response.setRole(user.getRole());

            responses.add(response);
        }

        return responses;
    }

    // Admin - Update Trainer
    public UserResponse updateTrainer(Integer id,
            UpdateTrainerRequest request) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null || !"TRAINER".equals(user.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Trainer not found");
        }

        if (request.getName() == null || request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (request.getEmail() == null ||
                !request.getEmail().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid email");
        }

        if (!user.getEmail().equalsIgnoreCase(request.getEmail()) &&
                userRepository.existsByEmail(request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user = userRepository.save(user);

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // Admin - Delete Trainer
    public String deleteTrainer(Integer id) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null || !"TRAINER".equals(user.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Trainer not found");
        }

        userRepository.delete(user);

        return "Trainer deleted successfully";
    }

    // View User Profile
    public UserResponse getProfile(Integer id) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // Update User Profile
    public UserResponse updateProfile(Integer id,
            UpdateProfileRequest request) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        if (request.getName() == null || request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (request.getEmail() == null ||
                !request.getEmail().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid email");
        }

        if (!user.getEmail().equalsIgnoreCase(request.getEmail()) &&
                userRepository.existsByEmail(request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user = userRepository.save(user);

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }

    // Get Trainer By ID
    public UserResponse getTrainerById(Integer id) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null || !"TRAINER".equals(user.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Trainer not found");
        }

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());

        return response;
    }
}