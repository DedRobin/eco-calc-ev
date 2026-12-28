-- CreateIndex
CREATE INDEX "RefreshToken_tokenHash_userId_idx" ON "RefreshToken"("tokenHash", "userId");
