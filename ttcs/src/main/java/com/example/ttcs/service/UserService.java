package com.example.ttcs.service;

import com.example.ttcs.model.Request.UserUpdateRequest;
import com.example.ttcs.model.Response.UserResponse;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.repo.UserTeamRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.apache.tomcat.util.modeler.modules.ModelerSource;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private UserTeamRepo userTeamRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private MinioService minioService;

    @Value("${minio.bucketName}") // lấy biến từ application.properties
    private String bucketName;

    public ResponseEntity<?> displayInfoCurrentUser(){
        try{
            // lấy thông tin của người dùng hiện tại
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
            userResponse.setUserTeamEntities(userEntity.getUserTeamEntities());
            return ResponseEntity.ok(userResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayUserById(Long id){
        try{
            UserEntity userEntity = userRepo.findOneById(id);

            UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
            userResponse.setUserTeamEntities(userEntity.getUserTeamEntities());
            return ResponseEntity.ok(userResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayAllInfoOfUser(){
        try{
            List<UserEntity> userEntities = userRepo.findAll();
            List<UserResponse> userResponses = new ArrayList<>();
            for(UserEntity userEntity: userEntities){
                UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
                userResponse.setUserTeamEntities(userEntity.getUserTeamEntities());
                userResponses.add(userResponse);
            }
            return ResponseEntity.ok(userResponses);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> updateUser(UserUpdateRequest userUpdateRequest, MultipartFile avatar){
        try{
            // nếu là người dùng hiện tại update thông tin cá nhân thì id = null
            if(userUpdateRequest.getId() == null){
                // lấy người dùng hiện tại
                UserEntity currentUser = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
                userUpdateRequest.setId(currentUser.getId());
            }

            // duyệt qua các field trong userUpdateRequest, field nào là null thì bỏ qua
            UserEntity userEntity = userRepo.findOneById(userUpdateRequest.getId());

            // kiểm tra email đã tồn tại ở người dùng khác hay chưa
            if(userUpdateRequest.getEmail() != null) {
                UserEntity existed = userRepo.findByUsername(userUpdateRequest.getEmail());
                if(existed != null && !existed.getId().equals(userEntity.getId())) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("Email đã tồn tại!");
                }
            }

            Field[] fields = UserUpdateRequest.class.getDeclaredFields();
            for (Field field : fields) {
                field.setAccessible(true); // Truy cập cả private field
                if (!field.getName().equals("id")) {
                    Object value = field.get(userUpdateRequest);
                    if (value != null) {
                        try {
                            Field entityField = UserEntity.class.getDeclaredField(field.getName());
                            entityField.setAccessible(true);
                            entityField.set(userEntity, value);
                        } catch (NoSuchFieldException e) {
                            // bỏ qua nếu UserEntity không có field đó
                        }
                    }
                }
            }

            // nếu người dùng cập nhật email, đồng bộ username = email mới
            if(userUpdateRequest.getEmail() != null){
                userEntity.setUsername(userUpdateRequest.getEmail());
            }

            if(avatar != null){
                // không xóa đường dẫn ảnh cũ trên minio và set đường dẫn mới. => sau có thể thêm API lấy tất cả các ảnh đại diện giống facebook
                String fileName = minioService.uploadFile(avatar, "avatar/" + userEntity.getEmail());
                userEntity.setAvatarUrl(fileName);
            }

            userRepo.save(userEntity);
            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> deleteUserById(Long id){
        try{

            // lấy thông tin của người đăng nhập hiện tại
            UserEntity userCurrent = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            // lấy ra thông tin của người dùng
            UserEntity userEntity = userRepo.findOneById(id);

            if(userCurrent.getId() == userEntity.getId()){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn không thể tự xóa chính mình!");
            }

            if(userEntity.getRoles().contains("Admin") || userEntity.getRoles().contains("Manager")){
                return  ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("bạn không thể xóa người này!");
            }

            // cập nhật is_delete = 1
            userEntity.setIsDelete(1L);

            // chuyển tất cả các hoạt động trong các bảng khác của user này thành Leave
            List<UserTeamEntity> userTeamEntities = new ArrayList<>();
            for(UserTeamEntity userTeamEntity: userEntity.getUserTeamEntities()){
                userTeamEntity.setStatus("Leave");
                userTeamEntities.add(userTeamEntity);
            }
            userEntity.getUserTeamEntities().clear();
            userEntity.getUserTeamEntities().addAll(userTeamEntities);

            userRepo.save(userEntity);
            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }

}
