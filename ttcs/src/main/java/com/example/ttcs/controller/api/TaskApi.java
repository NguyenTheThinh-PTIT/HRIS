package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.ConfirmTaskDTO;
import com.example.ttcs.model.Request.TaskCreateRequest;
import com.example.ttcs.model.Request.TaskDisplayRequest;
import com.example.ttcs.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/task")
public class TaskApi {

    @Autowired
    private TaskService taskService;

    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestPart("metadata") TaskCreateRequest taskCreateRequest,
                                    @RequestPart(value = "file", required = false) MultipartFile productLink){
        return taskService.createTask(taskCreateRequest, productLink);
    }

    @PutMapping("/confirm_task")
    public ResponseEntity<?> confirm(@RequestBody ConfirmTaskDTO confirmTaskDTO){
        return taskService.confirmTask(confirmTaskDTO);
    }

    @PutMapping("/confirm_completed_task")
    public ResponseEntity<?> confirmComplete(@RequestBody ConfirmTaskDTO confirmTaskDTO){
        return taskService.confirmCompleteTask(confirmTaskDTO);
    }

    @DeleteMapping("/cancel/{taskId}")
    public ResponseEntity<?> cancelAssignment(@PathVariable Long taskId){
        return taskService.cancelAssignment(taskId);
    }

    @PostMapping("/filter")
    public ResponseEntity<?> filterByFields(@RequestBody TaskDisplayRequest taskDisplayRequest){
        return taskService.filterTask(taskDisplayRequest);
    }

}
