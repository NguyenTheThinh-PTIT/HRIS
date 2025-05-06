package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.UploadFileDTO;
import com.example.ttcs.repo.ChatRepo;
import com.example.ttcs.service.MinioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/file")
public class FileUploadAPI {

    @Autowired
    private MinioService minioService;

    @PostMapping(value = "/upload")
    public ResponseEntity<?> uploadFile(@RequestPart("metadata") UploadFileDTO uploadFileDTO,
                                             @RequestPart("file") MultipartFile file) {

        String url = minioService.uploadFile(file, "task/" + uploadFileDTO.getTaskId() + "/" + uploadFileDTO.getSender());
        Map<String, String> res = new HashMap<>();
        res.put("url", url);
        return ResponseEntity.ok(res);
    }

}
