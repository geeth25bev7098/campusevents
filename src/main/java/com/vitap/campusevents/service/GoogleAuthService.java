package com.vitap.campusevents.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class GoogleAuthService {

    public record GoogleUserInfo(String sub, String email, String name) {}

    private final String clientId;
    private final Set<String> allowedDomains;
    private final Set<String> adminEmails;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GoogleAuthService(
        @Value("${app.google.client-id:}") String clientId,
        @Value("${app.google.allowed-domains:}") String allowedDomains,
        @Value("${app.admin-emails:}") String adminEmails,
        ObjectMapper objectMapper
    ) {
        this.clientId = clientId != null ? clientId.trim() : "";
        this.allowedDomains = parseCsvLower(allowedDomains);
        this.adminEmails = parseCsvLower(adminEmails);
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(8))
            .build();
    }

    public String getClientId() {
        return clientId;
    }

    public boolean isConfigured() {
        return !clientId.isBlank();
    }

    public boolean isPreconfiguredAdmin(String email) {
        return email != null && adminEmails.contains(email.trim().toLowerCase());
    }

    public GoogleUserInfo verifyIdToken(String idToken) {
        if (!isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID).");
        }
        if (idToken == null || idToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing Google ID token.");
        }

        try {
            String encoded = URLEncoder.encode(idToken.trim(), StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://oauth2.googleapis.com/tokeninfo?id_token=" + encoded))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired Google token.");
            }

            JsonNode json = objectMapper.readTree(response.body());
            String aud = json.path("aud").asString("");
            String iss = json.path("iss").asString("");
            String sub = json.path("sub").asString("");
            String email = json.path("email").asString("").trim().toLowerCase();
            String emailVerified = json.path("email_verified").asString("");
            String name = json.path("name").asString("").trim();

            if (!clientId.equals(aud)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google token audience mismatch.");
            }
            if (!"https://accounts.google.com".equals(iss) && !"accounts.google.com".equals(iss)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google token issuer.");
            }
            if (!"true".equalsIgnoreCase(emailVerified)) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google email is not verified.");
            }
            if (sub.isBlank() || email.isBlank()) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google profile is missing email or subject.");
            }

            if (!allowedDomains.isEmpty()) {
                int at = email.indexOf('@');
                String domain = at >= 0 ? email.substring(at + 1) : "";
                if (!allowedDomains.contains(domain)) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Only approved campus Google domains are allowed (" + String.join(", ", allowedDomains) + ").");
                }
            }

            if (name.isBlank()) {
                int at = email.indexOf('@');
                name = at > 0 ? email.substring(0, at) : "Campus User";
            }

            return new GoogleUserInfo(sub, email, name);
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                "Could not verify Google token with Google servers.");
        }
    }

    private Set<String> parseCsvLower(String csv) {
        if (csv == null || csv.isBlank()) return Set.of();
        return Arrays.stream(csv.split(","))
            .map(String::trim)
            .map(String::toLowerCase)
            .filter(s -> !s.isBlank())
            .collect(Collectors.toSet());
    }
}
