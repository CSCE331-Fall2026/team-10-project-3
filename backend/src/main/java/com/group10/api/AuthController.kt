package com.group10.api

import java.io.IOException
import java.security.GeneralSecurityException

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

data class GoogleLoginRequest (
    val credential: String
)

// class configured to handle HTTP requests over /auth
@RestController
@RequestMapping("/auth")
class AuthController (
    private val googleTokenVerifier: GoogleTokenVerifier
) {

    // POST requests will go on /auth/google
    @PostMapping("/google")
    fun googleLogin (
        @RequestBody request: GoogleLoginRequest
    ): ResponseEntity<Any> {
        if (request.credential.isBlank()) {
            return ResponseEntity.badRequest().body(
                mapOf("error" to "Credential is required")
            )
        }

        // Process: verify credential -> get payload -> map payload data into response
        return try {
            // get user credential payload from GoogleTokenVerifier
            val payload = googleTokenVerifier.verify(request.credential)
                ?: return ResponseEntity.status(401).body(
                    mapOf("error" to "Invalid Google credential")
                )
            
            if (payload.emailVerified != true) {
                return ResponseEntity.status(401).body(
                    mapOf("error" to "Unverified Google email address")
                )
            }

            // pull and map payload data into ResponseEntity with 'ok' status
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