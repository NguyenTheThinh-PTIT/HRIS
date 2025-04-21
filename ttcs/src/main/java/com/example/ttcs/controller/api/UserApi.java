package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.LoginDTO;
import com.example.ttcs.model.DTO.UpdatePasswordDTO;
import com.example.ttcs.model.DTO.UpdateRoleDTO;
import com.example.ttcs.model.Request.UserCreateRequest;
import com.example.ttcs.model.Request.UserUpdateRequest;
import com.example.ttcs.service.AccountService;
import com.example.ttcs.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.parameters.P;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/user")
public class UserApi {

    @Autowired
    private AccountService accountService;

    @Autowired
    private UserService userService;

    @PostMapping("/create_user")
    public ResponseEntity<?> create(@RequestPart("metadata") UserCreateRequest userCreateRequest,
                                    @RequestPart("file") MultipartFile avatar){
        return accountService.createUser(userCreateRequest, avatar);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO loginDTO){
        return accountService.login(loginDTO);
    }

    @PutMapping("/update_role")
    public ResponseEntity<?> updateRole(@RequestBody UpdateRoleDTO updateRoleDTO){
        return accountService.updateRole(updateRoleDTO);
    }

    @PutMapping("/delete_user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id){
        return userService.deleteUserById(id);
    }

    @PutMapping("/update_user_by_admin") // id != null
    public ResponseEntity<?> updateUser(@RequestPart("metadata") UserUpdateRequest userUpdateRequest,
                                     @RequestPart("file") MultipartFile avatar){
        return userService.updateUser(userUpdateRequest, avatar);
    }

    @PutMapping("/update_user_current") // id == null
    public ResponseEntity<?> updateCurrentUser(@RequestPart("metadata") UserUpdateRequest userUpdateRequest,
                                     @RequestPart("file") MultipartFile avatar){
        return userService.updateUser(userUpdateRequest, avatar);
    }

    @PutMapping("/update_password")
    public ResponseEntity<?> updatePassword(@RequestBody UpdatePasswordDTO updatePasswordDTO){
        return accountService.updatePassword(updatePasswordDTO);
    }

}
