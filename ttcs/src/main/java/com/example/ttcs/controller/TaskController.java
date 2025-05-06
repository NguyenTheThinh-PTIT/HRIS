package com.example.ttcs.controller;

import com.example.ttcs.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/task")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @GetMapping("/assignor") // hiển thị công việc của người giao việc
    public ResponseEntity<?> displayTaskOfAssignor(){
        return taskService.displayTaskOfAssignor();
    }


    @GetMapping("/assignee") // hiển thị công việc của người được giao việc
    public ResponseEntity<?> displayTaskAssignee(){
        return taskService.displayTaskOfAssignee();
    }


    @GetMapping("/current_user")
    public ResponseEntity<?> displayTaskOfCurrentUser(){
        return taskService.displayAllTaskOfUserCurrent();
    }


    @GetMapping("/display/{id}")
    public ResponseEntity<?> displayTaskById(@PathVariable Long id){
        return taskService.displayById(id);
    }


}
