package com.smartirrigation.backend.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.smartirrigation.backend.dto.ScanHistoryItem;
import com.smartirrigation.backend.dto.SnapshotResult;
import com.smartirrigation.backend.repository.ScanResultRepository;
import com.smartirrigation.backend.service.ScanImageStorage;
import com.smartirrigation.backend.service.SnapshotService;

@RestController
@RequestMapping("/api/v1/scans")
public class ScanController {

    private final SnapshotService snapshotService;
    private final ScanResultRepository scanResultRepository;
    private final ScanImageStorage scanImageStorage;

    public ScanController(SnapshotService snapshotService, ScanResultRepository scanResultRepository,
            ScanImageStorage scanImageStorage) {
        this.snapshotService = snapshotService;
        this.scanResultRepository = scanResultRepository;
        this.scanImageStorage = scanImageStorage;
    }

    /** The photo analysed in one saved scan. */
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> image(@PathVariable Long id) {
        byte[] jpeg = scanResultRepository.findById(id)
                .flatMap(s -> scanImageStorage.read(s.getImageFile()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No image for scan " + id));
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(7)).cachePrivate())
                .body(jpeg);
    }

    /** Every saved scan from the scan_results table, oldest first. */
    @GetMapping("/history")
    public List<ScanHistoryItem> history() {
        return scanResultRepository.findAllByOrderByCapturedAtAscIdAsc().stream()
                .map(ScanHistoryItem::from)
                .toList();
    }

    // Analyses a photo uploaded from a camera or a file.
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
                    "The photo is empty or larger than 5 MB"
            );
        }

        return snapshotService.analyzeImage(image.getBytes(), image.getOriginalFilename());
    }

    // Takes a photo with the greenhouse camera and analyses it.
    @PostMapping("/take-snapshot")
    public SnapshotResult takeSnapshot() {
        return snapshotService.takeSnapshot();
    }
}