package com.example.ttcs.controller;

import com.example.ttcs.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/notification")
public class NotitficationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/display")
    public ResponseEntity<?> display(){
        return notificationService.getNotifications();
    }

}
