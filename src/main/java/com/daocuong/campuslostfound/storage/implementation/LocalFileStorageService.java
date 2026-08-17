package com.daocuong.campuslostfound.storage.implementation;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.storage.service.FileStorageService;
import com.daocuong.campuslostfound.storage.service.StoredFile;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class LocalFileStorageService implements FileStorageService {

    private final Path storageRoot;
    private final String publicUrlPrefix;

    public LocalFileStorageService(
            @Value("${app.storage.local-root:uploads}") String localRoot,
            @Value("${app.storage.public-url-prefix:/uploads}") String publicUrlPrefix) {
        this.storageRoot = Paths.get(localRoot).toAbsolutePath().normalize();
        this.publicUrlPrefix = normalizePublicUrlPrefix(publicUrlPrefix);
    }

    @Override
    public StoredFile store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("File must not be empty");
        }

        String fileKey = "items/" + UUID.randomUUID() + extensionFor(file.getContentType());
        Path target = storageRoot.resolve(fileKey).normalize();
        if (!target.startsWith(storageRoot)) {
            throw new BusinessException("Invalid storage path");
        }

        try {
            Files.createDirectories(target.getParent());
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException exception) {
            throw new BusinessException("Could not store uploaded file");
        }

        return new StoredFile(fileKey, publicUrlPrefix + "/" + fileKey);
    }

    @Override
    public void delete(String fileKey) {
        if (fileKey == null || fileKey.isBlank()) {
            return;
        }

        Path target = storageRoot.resolve(fileKey).normalize();
        if (!target.startsWith(storageRoot)) {
            throw new BusinessException("Invalid storage path");
        }

        try {
            Files.deleteIfExists(target);
        } catch (IOException exception) {
            throw new BusinessException("Could not delete uploaded file");
        }
    }

    private String extensionFor(String contentType) {
        if ("image/png".equals(contentType)) {
            return ".png";
        }
        if ("image/webp".equals(contentType)) {
            return ".webp";
        }
        return ".jpg";
    }

    private String normalizePublicUrlPrefix(String value) {
        String prefix = value == null || value.isBlank() ? "/uploads" : value.trim();
        while (prefix.endsWith("/")) {
            prefix = prefix.substring(0, prefix.length() - 1);
        }
        return prefix.startsWith("/") ? prefix : "/" + prefix;
    }
}
