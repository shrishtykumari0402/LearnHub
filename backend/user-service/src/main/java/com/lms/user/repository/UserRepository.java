package com.lms.user.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.user.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {

    User findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(String role);
}