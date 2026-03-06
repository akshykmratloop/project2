import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  User, Mail, Shield, Calendar, Lock, Save, Loader2, Eye, EyeOff,
  Phone, CheckCircle2, AlertCircle, KeyRound, Smartphone, Copy, ShieldCheck
} from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState(user?.phone || "");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  const [twoFAStep, setTwoFAStep] = useState<"idle" | "qr" | "verify" | "backup">("idle");
  const [twoFASecret, setTwoFASecret] = useState("");
  const [twoFAQrDataUrl, setTwoFAQrDataUrl] = useState("");
  const [twoFAToken, setTwoFAToken] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [disablePassword, setDisablePassword] = useState("");
  const [showDisablePassword, setShowDisablePassword] = useState(false);

  const { data: authSettings } = useQuery<any>({
    queryKey: ["/api/auth/settings"],
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: { firstName: string; lastName: string }) =>
      apiRequest("PATCH", "/api/auth/profile", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile updated", description: "Your profile has been saved." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to update profile", variant: "destructive" });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      apiRequest("POST", "/api/auth/change-password", data),
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ title: "Password changed", description: "Your password has been updated." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to change password", variant: "destructive" });
    },
  });

  const sendEmailOtpMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/send-email-verification"),
    onSuccess: () => {
      setEmailOtpSent(true);
      toast({ title: "Code sent", description: "A verification code has been sent to your email." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to send verification code", variant: "destructive" });
    },
  });

  const verifyEmailMutation = useMutation({
    mutationFn: (code: string) => apiRequest("POST", "/api/auth/verify-email", { code }),
    onSuccess: () => {
      setEmailOtpSent(false);
      setEmailOtp("");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Email verified", description: "Your email address has been verified." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Invalid or expired code", variant: "destructive" });
    },
  });

  const sendPhoneOtpMutation = useMutation({
    mutationFn: (phone: string) => apiRequest("POST", "/api/auth/send-phone-verification", { phone }),
    onSuccess: () => {
      setPhoneOtpSent(true);
      toast({ title: "Code sent", description: "A verification code has been sent to your phone." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to send verification code", variant: "destructive" });
    },
  });

  const verifyPhoneMutation = useMutation({
    mutationFn: (code: string) => apiRequest("POST", "/api/auth/verify-phone", { code }),
    onSuccess: () => {
      setPhoneOtpSent(false);
      setPhoneOtp("");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Phone verified", description: "Your phone number has been verified." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Invalid or expired code", variant: "destructive" });
    },
  });

  const setup2FAMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/2fa/setup"),
    onSuccess: async (res) => {
      const data = await res.json();
      setTwoFASecret(data.secret);
      setTwoFAQrDataUrl(data.qrDataUrl);
      setTwoFAStep("qr");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to setup 2FA", variant: "destructive" });
    },
  });

  const verify2FASetupMutation = useMutation({
    mutationFn: (token: string) => apiRequest("POST", "/api/auth/2fa/verify-setup", { token }),
    onSuccess: async (res) => {
      const data = await res.json();
      setBackupCodes(data.backupCodes || []);
      setTwoFAStep("backup");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "2FA enabled", description: "Two-factor authentication has been enabled." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Invalid verification code", variant: "destructive" });
    },
  });

  const disable2FAMutation = useMutation({
    mutationFn: (password: string) => apiRequest("POST", "/api/auth/2fa/disable", { password }),
    onSuccess: () => {
      setDisablePassword("");
      setTwoFAStep("idle");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "2FA disabled", description: "Two-factor authentication has been disabled." });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message || "Failed to disable 2FA", variant: "destructive" });
    },
  });

  const handleProfileSave = () => {
    updateProfileMutation.mutate({ firstName, lastName });
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword) {
      toast({ title: "Error", description: "Please fill in all password fields", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "Error", description: "New password must be at least 6 characters", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "New passwords do not match", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({ currentPassword, newPassword });
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join("\n"));
    toast({ title: "Copied", description: "Backup codes copied to clipboard." });
  };

  const roleBadgeColor = (role: string) => {
    switch (role) {
      case "SUPER_ADMIN": return "destructive";
      case "TENANT_OWNER": return "default";
      case "ADMIN": return "secondary";
      default: return "outline";
    }
  };

  const formatRole = (role: string) => {
    return role?.replace(/_/g, " ") || "User";
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6" data-testid="page-profile">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-profile-title">Profile</h1>
          <p className="text-muted-foreground">Manage your account settings</p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16 border-2 border-border" data-testid="img-profile-avatar">
                {user?.profileImageUrl && <AvatarImage src={user.profileImageUrl} />}
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle data-testid="text-profile-name">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ""}` : user?.email}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Mail className="w-3.5 h-3.5" />
                  <span data-testid="text-profile-email">{user?.email}</span>
                </CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={roleBadgeColor(user?.role)} data-testid="badge-profile-role">
                    <Shield className="w-3 h-3 mr-1" />
                    {formatRole(user?.role)}
                  </Badge>
                  <Badge variant="outline">
                    <Calendar className="w-3 h-3 mr-1" />
                    Joined {formatDate(user?.createdAt)}
                  </Badge>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
            <CardDescription>Update your name and basic details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                value={user?.email || ""}
                disabled
                className="bg-muted"
                data-testid="input-email-readonly"
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label>Auth Provider</Label>
              <Input
                value={user?.authProvider === "email" ? "Email & Password" : (user?.authProvider || "").charAt(0).toUpperCase() + (user?.authProvider || "").slice(1)}
                disabled
                className="bg-muted"
                data-testid="input-auth-provider"
              />
            </div>

            <Button
              onClick={handleProfileSave}
              disabled={updateProfileMutation.isPending}
              data-testid="button-save-profile"
            >
              {updateProfileMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="w-5 h-5" />
              Security & Verification
            </CardTitle>
            <CardDescription>Verify your identity and secure your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Email Verification</span>
                </div>
                {user?.emailVerified ? (
                  <Badge variant="default" className="bg-green-600 hover:bg-green-700" data-testid="badge-email-verified">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-600 border-amber-400" data-testid="badge-email-not-verified">
                    <AlertCircle className="w-3 h-3 mr-1" /> Not Verified
                  </Badge>
                )}
              </div>

              {!user?.emailVerified && authSettings?.emailVerificationEnabled && (
                <div className="pl-6 space-y-3">
                  {!emailOtpSent ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => sendEmailOtpMutation.mutate()}
                      disabled={sendEmailOtpMutation.isPending}
                      data-testid="button-send-email-otp"
                    >
                      {sendEmailOtpMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                      Send Verification Code
                    </Button>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Enter the 6-digit code sent to your email</p>
                      <div className="flex items-center gap-3">
                        <InputOTP maxLength={6} value={emailOtp} onChange={setEmailOtp} data-testid="input-email-otp">
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                        <Button
                          size="sm"
                          onClick={() => verifyEmailMutation.mutate(emailOtp)}
                          disabled={emailOtp.length !== 6 || verifyEmailMutation.isPending}
                          data-testid="button-verify-email"
                        >
                          {verifyEmailMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                          Verify
                        </Button>
                      </div>
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline"
                        onClick={() => sendEmailOtpMutation.mutate()}
                        data-testid="button-resend-email-otp"
                      >
                        Resend code
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!user?.emailVerified && !authSettings?.emailVerificationEnabled && (
                <p className="text-xs text-muted-foreground pl-6">Email verification is currently disabled by the system administrator.</p>
              )}
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Phone Verification</span>
                </div>
                {user?.phoneVerified ? (
                  <Badge variant="default" className="bg-green-600 hover:bg-green-700" data-testid="badge-phone-verified">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-600 border-amber-400" data-testid="badge-phone-not-verified">
                    <AlertCircle className="w-3 h-3 mr-1" /> Not Verified
                  </Badge>
                )}
              </div>

              {authSettings?.phoneVerificationEnabled && (
                <div className="pl-6 space-y-3">
                  {!phoneOtpSent ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Input
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="+1234567890"
                          className="max-w-[200px]"
                          data-testid="input-phone-number"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (!phoneNumber.trim()) {
                              toast({ title: "Error", description: "Please enter a phone number", variant: "destructive" });
                              return;
                            }
                            sendPhoneOtpMutation.mutate(phoneNumber);
                          }}
                          disabled={sendPhoneOtpMutation.isPending}
                          data-testid="button-send-phone-otp"
                        >
                          {sendPhoneOtpMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                          Send Code
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Enter the 6-digit code sent to {phoneNumber}</p>
                      <div className="flex items-center gap-3">
                        <InputOTP maxLength={6} value={phoneOtp} onChange={setPhoneOtp} data-testid="input-phone-otp">
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                        <Button
                          size="sm"
                          onClick={() => verifyPhoneMutation.mutate(phoneOtp)}
                          disabled={phoneOtp.length !== 6 || verifyPhoneMutation.isPending}
                          data-testid="button-verify-phone"
                        >
                          {verifyPhoneMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                          Verify
                        </Button>
                      </div>
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline"
                        onClick={() => sendPhoneOtpMutation.mutate(phoneNumber)}
                        data-testid="button-resend-phone-otp"
                      >
                        Resend code
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!authSettings?.phoneVerificationEnabled && (
                <p className="text-xs text-muted-foreground pl-6">Phone verification is currently disabled by the system administrator.</p>
              )}
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Two-Factor Authentication (2FA)</span>
                </div>
                {user?.twoFactorEnabled ? (
                  <Badge variant="default" className="bg-green-600 hover:bg-green-700" data-testid="badge-2fa-enabled">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Enabled
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground" data-testid="badge-2fa-disabled">
                    Disabled
                  </Badge>
                )}
              </div>

              {authSettings?.twoFactorEnabled && (
                <div className="pl-6 space-y-3">
                  {!user?.twoFactorEnabled && twoFAStep === "idle" && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">
                        Add an extra layer of security by using an authenticator app like Google Authenticator or Authy.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setup2FAMutation.mutate()}
                        disabled={setup2FAMutation.isPending}
                        data-testid="button-setup-2fa"
                      >
                        {setup2FAMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                        <KeyRound className="w-3 h-3 mr-2" />
                        Enable 2FA
                      </Button>
                    </div>
                  )}

                  {twoFAStep === "qr" && (
                    <div className="space-y-3 bg-muted/50 p-4 rounded-lg border">
                      <p className="text-sm font-medium">Scan this QR code with your authenticator app</p>
                      <div className="flex justify-center py-2">
                        <img
                          src={twoFAQrDataUrl}
                          alt="2FA QR Code"
                          className="rounded-lg"
                          width={200}
                          height={200}
                          data-testid="img-2fa-qr"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Or manually enter this key:</p>
                        <code className="text-xs bg-background border rounded px-2 py-1 block break-all" data-testid="text-2fa-secret">
                          {twoFASecret}
                        </code>
                      </div>
                      <Separator />
                      <p className="text-sm">Enter the 6-digit code from your app to verify setup:</p>
                      <div className="flex items-center gap-3">
                        <InputOTP maxLength={6} value={twoFAToken} onChange={setTwoFAToken} data-testid="input-2fa-verify">
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                        <Button
                          size="sm"
                          onClick={() => verify2FASetupMutation.mutate(twoFAToken)}
                          disabled={twoFAToken.length !== 6 || verify2FASetupMutation.isPending}
                          data-testid="button-verify-2fa-setup"
                        >
                          {verify2FASetupMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                          Verify & Enable
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setTwoFAStep("idle"); setTwoFAToken(""); }}
                        data-testid="button-cancel-2fa-setup"
                      >
                        Cancel
                      </Button>
                    </div>
                  )}

                  {twoFAStep === "backup" && (
                    <div className="space-y-3 bg-muted/50 p-4 rounded-lg border">
                      <p className="text-sm font-medium">Save your backup codes</p>
                      <p className="text-xs text-muted-foreground">
                        These codes can be used to access your account if you lose your authenticator device.
                        Each code can only be used once. Save them in a secure location.
                      </p>
                      <div className="grid grid-cols-2 gap-2 bg-background border rounded-lg p-3" data-testid="text-backup-codes">
                        {backupCodes.map((code, i) => (
                          <code key={i} className="text-sm font-mono text-center py-1">
                            {code}
                          </code>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={copyBackupCodes}
                          data-testid="button-copy-backup-codes"
                        >
                          <Copy className="w-3 h-3 mr-2" />
                          Copy Codes
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => { setTwoFAStep("idle"); setBackupCodes([]); }}
                          data-testid="button-done-backup"
                        >
                          Done
                        </Button>
                      </div>
                    </div>
                  )}

                  {user?.twoFactorEnabled && twoFAStep === "idle" && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground">
                        Two-factor authentication is active. You will be prompted for a code when logging in.
                      </p>
                      <div className="space-y-2">
                        <Label className="text-xs">Enter your password to disable 2FA</Label>
                        <div className="flex items-center gap-2">
                          <div className="relative max-w-[200px]">
                            <Input
                              type={showDisablePassword ? "text" : "password"}
                              value={disablePassword}
                              onChange={(e) => setDisablePassword(e.target.value)}
                              placeholder="Your password"
                              data-testid="input-disable-2fa-password"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-full px-3"
                              onClick={() => setShowDisablePassword(!showDisablePassword)}
                            >
                              {showDisablePassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </Button>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => disable2FAMutation.mutate(disablePassword)}
                            disabled={!disablePassword || disable2FAMutation.isPending}
                            data-testid="button-disable-2fa"
                          >
                            {disable2FAMutation.isPending && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                            Disable 2FA
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!authSettings?.twoFactorEnabled && (
                <p className="text-xs text-muted-foreground pl-6">Two-factor authentication is currently disabled by the system administrator.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {user?.authProvider === "email" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lock className="w-5 h-5" />
                Change Password
              </CardTitle>
              <CardDescription>Update your login password</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    data-testid="input-current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    data-testid="button-toggle-current-password"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    data-testid="input-new-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    data-testid="button-toggle-new-password"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  data-testid="input-confirm-password"
                />
              </div>

              <Button
                onClick={handlePasswordChange}
                disabled={changePasswordMutation.isPending}
                variant="outline"
                data-testid="button-change-password"
              >
                {changePasswordMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4 mr-2" />
                )}
                Change Password
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="w-5 h-5" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">User ID</p>
                <p className="font-mono text-xs mt-1" data-testid="text-user-id">{user?.id}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Role</p>
                <p className="mt-1" data-testid="text-account-role">{formatRole(user?.role)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="mt-1">{formatDate(user?.createdAt)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="mt-1">{formatDate(user?.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
