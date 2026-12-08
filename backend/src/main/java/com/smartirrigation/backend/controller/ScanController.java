package com.smartirrigation.backend.controller;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.smartirrigation.backend.dto.SnapshotResult;
import com.smartirrigation.backend.service.SnapshotService;

@RestController
@RequestMapping("/api/v1/scans")
public class ScanController {

    private final SnapshotService snapshotService;

    public ScanController(SnapshotService snapshotService) {
        this.snapshotService = snapshotService;
    }

    // Kameradan veya dosyadan gelen fotoğrafı analiz eder.
    @PostMapping(
            value = "/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public SnapshotResult analyzeImage(
            @RequestPart("image") MultipartFile image
    ) throws IOException {

        if (image.isEmpty() || image.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Fotoğraf boş veya 5 MB'tan büyük"
            );
        }

        return snapshotService.analyzeImage(image.getBytes());
    }

    // Mevcut fotoğraf çekme işlemi.
    @PostMapping("/take-snapshot")
    public SnapshotResult takeSnapshot() {
        return snapshotService.takeSnapshot();
    }
}