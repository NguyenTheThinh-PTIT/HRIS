package com.example.ttcs.util;

import java.text.Normalizer;
import java.util.regex.Pattern;

public class FormatFileName {

    public static String normalizeFileName(String fileName) {
        String name = Normalizer.normalize(fileName, Normalizer.Form.NFD);
        name = name.replaceAll("\\p{M}", ""); // Bỏ dấu
        name = name.replaceAll("[^a-zA-Z0-9\\.\\-]", "-"); // Chuyển ký tự đặc biệt thành '-'
        return name;
    }

}
