package com.group10.api

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

data class GoogleLoginRequest (
    val credential: String
)

@RestController
@RequestMapping("/auth")
class AuthController {

    @PostMapping("/google")
    fun googleLogin (
        @RequestBody request: GoogleLoginRequest
    ): ResponseEntity<Any> {
        if (request.credential.isBlank()) {
            return ResponseEntity.badRequest().body(
                mapOf("error" to "Credential is required")
            )
        }
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED).body(
            mapOf("message" to "Endpoint reached successfully")
        )
    }
}
