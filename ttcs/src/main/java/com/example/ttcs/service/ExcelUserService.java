package com.example.ttcs.service;


import com.example.ttcs.model.Request.UserCreateRequest;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.UserRepo;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.Date;
import java.time.ZoneId;

@Service
public class ExcelUserService {

    @Autowired
    private UserRepo userRepository;

    @Autowired
    private AccountService accountService;

    @Autowired
    private EmailService emailService;


    // hàm xử lý ngày tháng từ file excel
    public LocalDate getLocalDateFromCell(Cell cell) {
        if (cell == null || cell.getCellType() == CellType.BLANK) return null;

        if (cell.getCellType() == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) {
            Date date = cell.getDateCellValue();
            return date.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        }

        if (cell.getCellType() == CellType.STRING) {
            try {
                return LocalDate.parse(cell.getStringCellValue()); // Chuỗi kiểu "yyyy-MM-dd"
            } catch (Exception e) {
                System.out.println("Không thể parse chuỗi ngày: " + cell.getStringCellValue());
            }
        }

        return null;
    }


    public void saveUsersFromExcel(MultipartFile file) throws IOException {
        try{
            Workbook workbook = new XSSFWorkbook(file.getInputStream());
            Sheet sheet = workbook.getSheetAt(0);

            for (int i = 1; i <= sheet.getLastRowNum(); i++) { // Bỏ dòng đầu (tiêu đề)
                Row row = sheet.getRow(i);
                if (row == null) continue;

                UserCreateRequest user = new UserCreateRequest();
                user.setFullName(row.getCell(0).getStringCellValue());
                user.setEmail(row.getCell(1).getStringCellValue());
                user.setBirthDate(getLocalDateFromCell(row.getCell(2)));
                user.setSex(row.getCell(3).getStringCellValue());
                user.setNumberPhone(row.getCell(4).getStringCellValue());
                user.setWorkplace(row.getCell(5).getStringCellValue());
                user.setMaritalStatus(row.getCell(6).getStringCellValue());
                user.setNation(row.getCell(7).getStringCellValue());
                user.setReligion(row.getCell(8).getStringCellValue());
                user.setOriginalPlace(row.getCell(9).getStringCellValue());
                user.setCurrentResidence(row.getCell(10).getStringCellValue());
                user.setInterest(row.getCell(11).getStringCellValue());
                user.setFavoriteColor(row.getCell(12).getStringCellValue());
                user.setFavoriteFood(row.getCell(13).getStringCellValue());

                UserEntity userEntity = accountService.handleCreateUser(user);
                userEntity.setAvatarUrl("http://localhost:9000/ttcs/avatar/default-avatar.jpg"); // xét avatar mặc định.

                userRepository.save(userEntity);

                // HTML nội dung email
                String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                        "<p>Tài khoản TYP của bạn: " + userEntity.getUsername() + "</p>" +
                        "<p>Mật khẩu: " + userEntity.getNumberPhone() + "@123</p>";

                emailService.sendHtmlEmailWithAttachment(
                        userEntity.getEmail(),
                        "Thông báo tài khoản TYP",
                        html,
                        null
                );

            }

            workbook.close();

        }catch (Exception e){

        }
    }


}

