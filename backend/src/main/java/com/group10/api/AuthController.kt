package com.group10.api

import java.io.IOException
import java.security.GeneralSecurityException

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

/** Carries the Google ID token supplied by the sign-in client. */
data class GoogleLoginRequest(
    val credential: String
)


/** Handles Google sign-in requests under the authentication API. */
@RestController
@RequestMapping("/auth")
class AuthController(
    private val googleTokenVerifier: GoogleTokenVerifier
) {
    /**
     * Validates the Google credential and returns the verified account details.
     *
     * @param request the client request containing the Google ID token
     * @return the verified account details or an HTTP error response
     */
    @PostMapping("/google")
    fun googleLogin(
        @RequestBody request: GoogleLoginRequest
    ): ResponseEntity<Any> {
        if (request.credential.isBlank()) {
            return ResponseEntity.badRequest().body(
                mapOf("error" to "Credential is required")
            )
        }

        return try {
            val payload = googleTokenVerifier.verify(request.credential)
                ?: return ResponseEntity.status(401).body(
                    mapOf("error" to "Invalid Google credential")
                )

            if (payload.emailVerified != true) {
                return ResponseEntity.status(401).body(
                    mapOf("error" to "Unverified Google email address")
                )
            }

            ResponseEntity.ok(
                mapOf(
                    "googleSubject" to payload.subject,
                    "email" to payload.email,
                    "name" to payload["name"]
                )
            )
        } catch (exception: GeneralSecurityException) {
            return ResponseEntity.status(401).body(
                mapOf("error" to "Invalid Google credential")
            )
        } catch (exception: IOException) {
            return ResponseEntity.status(401).body(
                mapOf("error" to "Unable to reach Google")
            )
        }
    }
}
