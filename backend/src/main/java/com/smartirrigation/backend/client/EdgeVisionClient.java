package com.smartirrigation.backend.client;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.smartirrigation.backend.dto.CaptureResponse;
import com.smartirrigation.backend.dto.EdgeCamera;
import com.smartirrigation.backend.exception.AiServiceException;

@Component
public class EdgeVisionClient {

    private static final Logger log = LoggerFactory.getLogger(EdgeVisionClient.class);

    private final RestClient restClient;

    public EdgeVisionClient(RestClient aiServiceRestClient) {
        this.restClient = aiServiceRestClient;
    }
    public CaptureResponse analyzeImage(String imageBase64) {
    try {
        CaptureResponse response = restClient.post()
                .uri("/analyze-image")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("imageBase64", imageBase64))
                .retrieve()
                .body(CaptureResponse.class);

        if (response == null
                || response.imageBase64() == null
                || response.imageBase64().isBlank()) {
            throw new AiServiceException(
                    "AI servisi boş görüntü döndürdü"
            );
        }

        return response;

    } catch (RestClientException e) {
        throw new AiServiceException(
                "Fotoğraf analizi başarısız oldu", e
        );
    }
}

    /** Asks the edge service which cameras it can open, with a preview photo of each. */
    public List<EdgeCamera> detectCameras() {
        try {
            EdgeCamera[] cameras = restClient.get()
                    .uri("/cameras")
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(EdgeCamera[].class);
            return cameras == null ? List.of() : List.of(cameras);
        } catch (RestClientException e) {
            throw new AiServiceException("Cameras could not be detected: " + e.getMessage(), e);
        }
    }

    /**
     * @param imagePath   file to analyse, or null to take a live photo
     * @param cameraIndex camera for a live photo, or null for the edge service's default
     */
    public CaptureResponse capture(String imagePath, Integer cameraIndex) {
        Map<String, Object> body = new HashMap<>();
        if (imagePath != null) {
            body.put("imagePath", imagePath);
        } else if (cameraIndex != null) {
            body.put("cameraIndex", cameraIndex);
        }
        log.info("Requesting capture from edge vision service: POST /capture {}", body);
        try {
            RestClient.RequestBodySpec request = restClient.post()
                    .uri("/capture")
                    .accept(MediaType.APPLICATION_JSON);
            if (!body.isEmpty()) {
                request = request.contentType(MediaType.APPLICATION_JSON).body(body);
            }

            CaptureResponse response = request.retrieve().body(CaptureResponse.class);

            if (response == null || response.imageBase64() == null || response.imageBase64().isBlank()) {
                throw new AiServiceException("Edge vision service returned an empty image payload");
            }
            return response;
        } catch (RestClientResponseException e) {
            throw new AiServiceException("Edge vision service responded %d: %s"
                    .formatted(e.getStatusCode().value(), e.getResponseBodyAsString()), e);
        } catch (RestClientException e) {
            Throwable root = e.getMostSpecificCause();
            String reason = root.getMessage() != null ? root.getMessage() : root.getClass().getSimpleName();
            throw new AiServiceException("Edge vision service call failed (is it running at the configured ai.service.url?): " + reason, e);
        }
    }
}
