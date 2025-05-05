package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.UploadFileDTO;
import com.example.ttcs.repo.ChatRepo;
import com.example.ttcs.service.MinioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/file")
public class FileUploadAPI {

    @Autowired
    private MinioService minioService;

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestPart("file") MultipartFile file,
                                             @RequestPart("metadata") UploadFileDTO uploadFileDTO) {

        String url = minioService.uploadFile(file, "task/" + uploadFileDTO.getTaskId() + "/" + uploadFileDTO.getSender());
        return ResponseEntity.ok(url);
    }

}
