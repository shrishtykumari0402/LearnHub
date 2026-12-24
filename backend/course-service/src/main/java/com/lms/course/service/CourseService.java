package com.lms.course.service;

import java.util.List;

import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;

import com.lms.course.entity.Course;
import com.lms.course.repository.CourseRepository;
import com.lms.course.dto.CourseRequest;
import com.lms.course.dto.CourseResponse;
import com.lms.course.dto.AssignTrainerRequest;
import com.lms.course.dto.TrainerResponse;
import com.lms.course.dto.CourseStatistics;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final RestTemplate restTemplate;

    public CourseService(CourseRepository courseRepository,
                         RestTemplate restTemplate) {

        this.courseRepository = courseRepository;
        this.restTemplate = restTemplate;
    }

    // Validate Course Details

    private void validateCourse(CourseRequest request) {

        if (request.getCourseName() == null ||
                request.getCourseName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Course name is required");
        }

        if (request.getCourseDescription() == null ||
                request.getCourseDescription().isBlank() ||
                request.getCourseDescription().length() > 2000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid course description");
        }

        if (request.getCourseDuration() == null ||
                request.getCourseDuration().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Course duration is required");
        }

        if (request.getCourseFee() == null ||
                request.getCourseFee().signum() < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid course fee");
        }
    }

    // Convert Course to CourseResponse

    private CourseResponse getResponse(Course course) {

        CourseResponse response = new CourseResponse();

        response.setId(course.getId());
        response.setCourseName(course.getCourseName());
        response.setCourseDescription(course.getCourseDescription());
        response.setCourseDuration(course.getCourseDuration());
        response.setCourseFee(course.getCourseFee());
        response.setCourseStatus(course.getCourseStatus());
        response.setTrainerId(course.getTrainerId());
        response.setCreatedDate(course.getCreatedDate());

        return response;
    }

    // Admin - Create Course

    public CourseResponse createCourse(CourseRequest request) {

        validateCourse(request);

        Course course = new Course();

        course.setCourseName(request.getCourseName());
        course.setCourseDescription(request.getCourseDescription());
        course.setCourseDuration(request.getCourseDuration());
        course.setCourseFee(request.getCourseFee());
        course.setCourseStatus("INACTIVE");

        course = courseRepository.save(course);

        return getResponse(course);
    }

    // Admin - View All Courses

    public List<CourseResponse> getAllCourses() {

        List<Course> courses = courseRepository.findAll();

        List<CourseResponse> responses = new ArrayList<>();

        for (Course course : courses) {

            responses.add(getResponse(course));
        }

        return responses;
    }

    // Admin - View Course By ID

    public CourseResponse getCourseById(Integer id) {

        Course course = courseRepository.findById(id).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        return getResponse(course);
    }

    // Admin - Update Course

    public CourseResponse updateCourse(Integer id, CourseRequest request) {

        Course course = courseRepository.findById(id).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        validateCourse(request);

        course.setCourseName(request.getCourseName());
        course.setCourseDescription(request.getCourseDescription());
        course.setCourseDuration(request.getCourseDuration());
        course.setCourseFee(request.getCourseFee());

        course = courseRepository.save(course);

        return getResponse(course);
    }

    // Admin - Delete Course

    public String deleteCourse(Integer id) {

        Course course = courseRepository.findById(id).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        courseRepository.delete(course);

        return "Course deleted successfully";
    }

    // Admin - Assign Trainer

    public CourseResponse assignTrainer(Integer id,
            AssignTrainerRequest request, String token) {

        Course course = courseRepository.findById(id).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        if (request.getTrainerId() == null ||
                request.getTrainerId() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid trainer ID");
        }

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = "http://user-service/admin/trainers/"
                + request.getTrainerId();

        TrainerResponse trainer;

        try {

            ResponseEntity<TrainerResponse> result =
                    restTemplate.exchange(url, HttpMethod.GET,
                            entity, TrainerResponse.class);

            trainer = result.getBody();

        } catch (HttpClientErrorException e) {

            if (e.getStatusCode().value() == 404) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Trainer not found");
            }

            throw new ResponseStatusException(
                    e.getStatusCode(), "Trainer verification failed");

        } catch (RestClientException | IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "User Service unavailable");
        }

        if (trainer == null ||
                !"TRAINER".equals(trainer.getRole()) ||
                !request.getTrainerId().equals(trainer.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid trainer");
        }

        course.setTrainerId(trainer.getId());

        course = courseRepository.save(course);

        return getResponse(course);
    }
 // Admin - Activate and Deactivate Course

    public CourseResponse updateCourseStatus(Integer id, String status) {

        Course course = courseRepository.findById(id).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        if (!"ACTIVE".equals(status) && !"INACTIVE".equals(status)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid course status");
        }

        course.setCourseStatus(status);

        course = courseRepository.save(course);

        return getResponse(course);
    }
 // Trainer - View Assigned Courses

    public List<CourseResponse> getTrainerCourses(Integer trainerId) {

        List<Course> courses =
                courseRepository.findByTrainerId(trainerId);

        List<CourseResponse> responses = new ArrayList<>();

        for (Course course : courses) {

            responses.add(getResponse(course));
        }

        return responses;
    }

    // Student - View Available Courses

    public List<CourseResponse> getActiveCourses() {

        List<Course> courses =
                courseRepository.findByCourseStatus("ACTIVE");

        List<CourseResponse> responses = new ArrayList<>();

        for (Course course : courses) {

            responses.add(getResponse(course));
        }

        return responses;
    }
 // Admin - Course Statistics

    public CourseStatistics getCourseStatistics() {

        CourseStatistics statistics = new CourseStatistics();

        statistics.setTotalCourses(courseRepository.count());

        statistics.setActiveCourses(
                courseRepository.countByCourseStatus("ACTIVE"));

        statistics.setInactiveCourses(
                courseRepository.countByCourseStatus("INACTIVE"));

        return statistics;
    }
}