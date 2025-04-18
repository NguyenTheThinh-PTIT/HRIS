package com.example.ttcs.controller;

import com.example.ttcs.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user/display")
public class UserController {

    @Autowired
    private UserService userService;


    @GetMapping("/info_current_user")
    public ResponseEntity<?> displayCurrentUser(){
        return userService.displayInfoCurrentUser();
    }

    @GetMapping("/info_by_id/{id}") // Admin và Manager
    public ResponseEntity<?> displayUserById(@PathVariable Long id){
        return userService.displayUserById(id);
    }

    @GetMapping("/all")
    public ResponseEntity<?> displayAllInfoOfUser(){
        return userService.displayAllInfoOfUser();
    }

}
