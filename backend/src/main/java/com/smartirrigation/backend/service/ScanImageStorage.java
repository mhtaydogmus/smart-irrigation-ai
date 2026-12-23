package com.smartirrigation.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.smartirrigation.backend.config.StorageProperties;

/**
 * Keeps every analysed photo as a JPEG file on disk. The database stores only the file name;
 * images themselves stay out of PostgreSQL.
 */
@Service
public class ScanImageStorage {

    private static final Logger log = LoggerFactory.getLogger(ScanImageStorage.class);
    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss");
    /** Only names this class generates are ever read back, so a bad database value cannot escape the directory. */
    private static final Pattern OWN_NAME = Pattern.compile("^\\d{8}-\\d{6}-[0-9a-f]{8}\\.jpg$");

    private final Path directory;

    public ScanImageStorage(StorageProperties props) {
        this.directory = resolveDirectory(props.imageDirectory());
        log.info("Scan images are stored in {}", directory);
    }

    /** Writes the JPEG and returns its file name, or empty if it could not be written. */
    public Optional<String> save(byte[] jpeg) {
        if (jpeg == null || jpeg.length == 0) {
            return Optional.empty();
        }
        String name = STAMP.format(LocalDateTime.now(ZoneOffset.UTC)) + "-"
                + UUID.randomUUID().toString().substring(0, 8) + ".jpg";
        try {
            Files.createDirectories(directory);
            Files.write(directory.resolve(name), jpeg);
            return Optional.of(name);
        } catch (IOException e) {
            log.error("Could not save scan image {} in {}, scan continues without it", name, directory, e);
            return Optional.empty();
        }
    }

    public Optional<byte[]> read(String fileName) {
        if (fileName == null || !OWN_NAME.matcher(fileName).matches()) {
            return Optional.empty();
        }
        Path file = directory.resolve(fileName);
        try {
            return Files.isRegularFile(file) ? Optional.of(Files.readAllBytes(file)) : Optional.empty();
        } catch (IOException e) {
            log.warn("Could not read scan image {}: {}", file, e.getMessage());
            return Optional.empty();
        }
    }

    private static Path resolveDirectory(String configured) {
        if (configured != null && !configured.isBlank()) {
            return Path.of(configured).toAbsolutePath().normalize();
        }
        Path cwd = Path.of("").toAbsolutePath();
        for (Path dir = cwd; dir != null; dir = dir.getParent()) {
            if (Files.isDirectory(dir.resolve("backend")) && Files.isDirectory(dir.resolve("edge-vision-service"))) {
                return dir.resolve("scan-images");
            }
        }
        return cwd.resolve("scan-images");
    }
}
