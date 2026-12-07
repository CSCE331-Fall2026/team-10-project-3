package com.group10.api

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport
import com.google.api.client.json.gson.GsonFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service

/** Checks Google ID tokens against the configured client audience. */
@Service
class GoogleTokenVerifier(
    @Value($$"${google.client-id}")
    clientId: String
) {
    private val verifier = GoogleIdTokenVerifier.Builder(
        GoogleNetHttpTransport.newTrustedTransport(),
        GsonFactory.getDefaultInstance(),
    )
        .setAudience(listOf(clientId))
        .build()

    /**
     * Verifies the signature and claims in a Google ID token.
     *
     * @param credential the Google ID token supplied by the client
     * @return the verified token payload, or null if verification fails
     */
    fun verify(credential: String): GoogleIdToken.Payload? {
        return verifier.verify(credential)?.payload
    }
}
