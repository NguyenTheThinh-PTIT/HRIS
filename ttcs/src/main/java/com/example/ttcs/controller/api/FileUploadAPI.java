package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.UploadFileDTO;
import com.example.ttcs.service.MinioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/file")
public class FileUploadAPI {

    @Autowired
    private MinioService minioService;

    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file,
                                             @RequestParam("metadata") UploadFileDTO uploadFileDTO) {

        String url = minioService.uploadFile(file, "task/" + uploadFileDTO.getTaskId() + "/" + uploadFileDTO.getSender());
        return ResponseEntity.ok(url);
    }

}
