import { useState } from "react";
import Header from "@/components/Header";
import { useLanguage } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2, Users, Mail, Clock, Send, CheckCircle, XCircle, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AdminPageProps {
  userEmail: string;
}

interface UserWithStats {
  id: string;
  email: string;
  notificationEmail: string | null;
  reminderDays: string;
  reminderTime: string;
  birthdaysCount: number;
  recentEmails: number;
  lastEmailStatus: string | null;
  lastEmailSent: string | null;
}

interface EmailLog {
  id: string;
  userId: string;
  recipientEmail: string;
  subject: string;
  status: string;
  messageId: string | null;
  errorMessage: string | null;
  birthdayIds: string | null;
  sentAt: string | null;
}

interface EmailStatus {
  mode: string;
  ethereal: { user: string; pass: string } | null;
  message: string;
}

interface TestReminderResult {
  success: boolean;
  message: string;
  previewUrl?: string;
  birthdaysIncluded?: Array<{ name: string; daysUntil: number }>;
  error?: string;
  etherealMode: boolean;
  etherealCredentials?: { user: string; pass: string };
}

export default function AdminPage({ userEmail }: AdminPageProps) {
  const { t, language } = useLanguage();
  const { logout } = useAuth();
  const [testResult, setTestResult] = useState<TestReminderResult | null>(null);

  const { data: users = [], isLoading: usersLoading, refetch: refetchUsers } = useQuery<UserWithStats[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: emailLogs = [], isLoading: logsLoading, refetch: refetchLogs } = useQuery<EmailLog[]>({
    queryKey: ["/api/admin/email-logs"],
  });

  const { data: emailStatus } = useQuery<EmailStatus>({
    queryKey: ["/api/email/status"],
  });

  const sendTestMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/debug/send-reminder", { language });
      return res.json();
    },
    onSuccess: (data) => {
      setTestResult(data);
      refetchLogs();
    },
  });

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleRefresh = () => {
    refetchUsers();
    refetchLogs();
  };

  const isSpanish = language === "es";

  const getStatusBadge = (status: string | null) => {
    if (!status) return null;
    switch (status) {
      case "sent":
        return <Badge className="bg-green-600"><CheckCircle className="w-3 h-3 mr-1" />{isSpanish ? "Enviado" : "Sent"}</Badge>;
      case "failed":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />{isSpanish ? "Fallido" : "Failed"}</Badge>;
      case "pending":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />{isSpanish ? "Pendiente" : "Pending"}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (usersLoading || logsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header userEmail={userEmail} onLogout={handleLogout} isAdmin={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header userEmail={userEmail} onLogout={handleLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground" data-testid="text-admin-title">
              {isSpanish ? "Panel de Administración" : "Admin Dashboard"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isSpanish ? "Gestiona usuarios y monitorea el envío de emails" : "Manage users and monitor email delivery"}
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline" data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            {isSpanish ? "Actualizar" : "Refresh"}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{isSpanish ? "Total Usuarios" : "Total Users"}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-users">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{isSpanish ? "Emails Enviados" : "Emails Sent"}</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-emails">{emailLogs.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{isSpanish ? "Modo Email" : "Email Mode"}</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold" data-testid="text-email-mode">
                {emailStatus?.mode === "test" ? (
                  <Badge variant="secondary">{isSpanish ? "Prueba (Ethereal)" : "Test (Ethereal)"}</Badge>
                ) : (
                  <Badge className="bg-green-600">{isSpanish ? "Producción" : "Production"}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              {isSpanish ? "Probar Envío de Email" : "Test Email Sending"}
            </CardTitle>
            <CardDescription>
              {isSpanish 
                ? "Envía un email de prueba con tus cumpleaños registrados" 
                : "Send a test email with your registered birthdays"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button 
                onClick={() => sendTestMutation.mutate()} 
                disabled={sendTestMutation.isPending}
                data-testid="button-send-test"
              >
                {sendTestMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                {isSpanish ? "Enviar Email de Prueba" : "Send Test Email"}
              </Button>

              {testResult && (
                <div className="mt-4 p-4 rounded-lg border bg-card">
                  <div className="flex items-center gap-2 mb-2">
                    {testResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className="font-medium">{testResult.message}</span>
                  </div>
                  
                  {testResult.previewUrl && (
                    <div className="mt-2">
                      <span className="text-sm text-muted-foreground">
                        {isSpanish ? "URL de previsualización:" : "Preview URL:"}
                      </span>
                      <a 
                        href={testResult.previewUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block text-sm text-primary hover:underline break-all"
                        data-testid="link-preview-url"
                      >
                        {testResult.previewUrl}
                      </a>
                    </div>
                  )}

                  {testResult.birthdaysIncluded && testResult.birthdaysIncluded.length > 0 && (
                    <div className="mt-3">
                      <span className="text-sm text-muted-foreground">
                        {isSpanish ? "Cumpleaños incluidos:" : "Birthdays included:"}
                      </span>
                      <ul className="mt-1 text-sm space-y-1">
                        {testResult.birthdaysIncluded.map((b, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span>{b.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {b.daysUntil === 0 
                                ? (isSpanish ? "¡Hoy!" : "Today!") 
                                : b.daysUntil === 1 
                                  ? (isSpanish ? "Mañana" : "Tomorrow")
                                  : (isSpanish ? `En ${b.daysUntil} días` : `In ${b.daysUntil} days`)}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {testResult.etherealCredentials && (
                    <div className="mt-3 p-2 bg-muted rounded text-xs">
                      <div className="font-medium mb-1">{isSpanish ? "Credenciales Ethereal:" : "Ethereal Credentials:"}</div>
                      <div>User: {testResult.etherealCredentials.user}</div>
                      <div>Pass: {testResult.etherealCredentials.pass}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              {isSpanish ? "Usuarios" : "Users"} ({users.length})
            </TabsTrigger>
            <TabsTrigger value="logs" data-testid="tab-logs">
              <Mail className="w-4 h-4 mr-2" />
              {isSpanish ? "Logs de Email" : "Email Logs"} ({emailLogs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-4">
            <div className="space-y-3">
              {users.map((user) => (
                <Card key={user.id} data-testid={`card-user-${user.id}`}>
                  <CardContent className="pt-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="font-medium">{user.email}</div>
                        <div className="text-sm text-muted-foreground">
                          {isSpanish ? "Notificar a:" : "Notify:"} {user.notificationEmail || user.email}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="outline">
                            {user.birthdaysCount} {isSpanish ? "cumpleaños" : "birthdays"}
                          </Badge>
                          <Badge variant="outline">
                            {isSpanish ? "Recordar:" : "Remind:"} {user.reminderDays} {isSpanish ? "días antes" : "days before"}
                          </Badge>
                          <Badge variant="outline">
                            {user.reminderTime}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-1">
                          {user.recentEmails} {isSpanish ? "emails recientes" : "recent emails"}
                        </div>
                        {getStatusBadge(user.lastEmailStatus)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="logs" className="mt-4">
            <div className="space-y-3">
              {emailLogs.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    {isSpanish ? "No hay logs de email todavía" : "No email logs yet"}
                  </CardContent>
                </Card>
              ) : (
                emailLogs.map((log) => (
                  <Card key={log.id} data-testid={`card-log-${log.id}`}>
                    <CardContent className="pt-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="font-medium">{log.subject}</div>
                          <div className="text-sm text-muted-foreground">
                            {isSpanish ? "Para:" : "To:"} {log.recipientEmail}
                          </div>
                          {log.messageId && (
                            <div className="text-xs text-muted-foreground font-mono">
                              ID: {log.messageId}
                            </div>
                          )}
                          {log.errorMessage && (
                            <div className="text-sm text-red-500">
                              {isSpanish ? "Error:" : "Error:"} {log.errorMessage}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          {getStatusBadge(log.status)}
                          {log.sentAt && (
                            <div className="text-xs text-muted-foreground mt-1">
                              {new Date(log.sentAt).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
