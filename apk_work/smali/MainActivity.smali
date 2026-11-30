.class public Lcom/example/tiku/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"


# static fields
.field private static final REQ_FILE_CHOOSER:I = 0x3e9

.field private static final REQ_TAKE_PHOTO:I = 0x3ea

.field private static final TAG:Ljava/lang/String; = "TikuHelper"


# instance fields
.field private cameraImageUri:Landroid/net/Uri;

.field private filePathCallback:Landroid/webkit/ValueCallback;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Landroid/webkit/ValueCallback<",
            "[",
            "Landroid/net/Uri;",
            ">;"
        }
    .end annotation
.end field

.field private isCaptureRequest:Z

.field private progressBar:Landroid/widget/ProgressBar;

.field private webView:Landroid/webkit/WebView;


# direct methods
.method static bridge synthetic -$$Nest$fgetcameraImageUri(Lcom/example/tiku/MainActivity;)Landroid/net/Uri;
    .locals 0

    iget-object p0, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetfilePathCallback(Lcom/example/tiku/MainActivity;)Landroid/webkit/ValueCallback;
    .locals 0

    iget-object p0, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetisCaptureRequest(Lcom/example/tiku/MainActivity;)Z
    .locals 0

    iget-boolean p0, p0, Lcom/example/tiku/MainActivity;->isCaptureRequest:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetprogressBar(Lcom/example/tiku/MainActivity;)Landroid/widget/ProgressBar;
    .locals 0

    iget-object p0, p0, Lcom/example/tiku/MainActivity;->progressBar:Landroid/widget/ProgressBar;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fputcameraImageUri(Lcom/example/tiku/MainActivity;Landroid/net/Uri;)V
    .locals 0

    iput-object p1, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputfilePathCallback(Lcom/example/tiku/MainActivity;Landroid/webkit/ValueCallback;)V
    .locals 0

    iput-object p1, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputisCaptureRequest(Lcom/example/tiku/MainActivity;Z)V
    .locals 0

    iput-boolean p1, p0, Lcom/example/tiku/MainActivity;->isCaptureRequest:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$mclearCallback(Lcom/example/tiku/MainActivity;)V
    .locals 0

    invoke-direct {p0}, Lcom/example/tiku/MainActivity;->clearCallback()V

    return-void
.end method

.method static bridge synthetic -$$Nest$mcreateImageFile(Lcom/example/tiku/MainActivity;)Ljava/io/File;
    .locals 0

    invoke-direct {p0}, Lcom/example/tiku/MainActivity;->createImageFile()Ljava/io/File;

    move-result-object p0

    return-object p0
.end method

.method public constructor <init>()V
    .locals 1

    .line 30
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 40
    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/example/tiku/MainActivity;->isCaptureRequest:Z

    return-void
.end method

.method private clearCallback()V
    .locals 2

    .line 168
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    const/4 v1, 0x0

    if-eqz v0, :cond_0

    .line 169
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    invoke-interface {v0, v1}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 170
    iput-object v1, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    .line 172
    :cond_0
    iput-object v1, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    .line 173
    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/example/tiku/MainActivity;->isCaptureRequest:Z

    .line 174
    return-void
.end method

.method private createImageFile()Ljava/io/File;
    .locals 5
    .annotation system Ldalvik/annotation/Throws;
        value = {
            Ljava/io/IOException;
        }
    .end annotation

    .line 159
    new-instance v0, Ljava/text/SimpleDateFormat;

    const-string v1, "yyyyMMdd_HHmmss"

    sget-object v2, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-direct {v0, v1, v2}, Ljava/text/SimpleDateFormat;-><init>(Ljava/lang/String;Ljava/util/Locale;)V

    new-instance v1, Ljava/util/Date;

    invoke-direct {v1}, Ljava/util/Date;-><init>()V

    invoke-virtual {v0, v1}, Ljava/text/SimpleDateFormat;->format(Ljava/util/Date;)Ljava/lang/String;

    move-result-object v0

    .line 160
    .local v0, "timeStamp":Ljava/lang/String;
    new-instance v1, Ljava/io/File;

    sget-object v2, Landroid/os/Environment;->DIRECTORY_PICTURES:Ljava/lang/String;

    invoke-virtual {p0, v2}, Lcom/example/tiku/MainActivity;->getExternalFilesDir(Ljava/lang/String;)Ljava/io/File;

    move-result-object v2

    const-string v3, "camera"

    invoke-direct {v1, v2, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 161
    .local v1, "dir":Ljava/io/File;
    invoke-virtual {v1}, Ljava/io/File;->exists()Z

    move-result v2

    if-nez v2, :cond_0

    .line 162
    invoke-virtual {v1}, Ljava/io/File;->mkdirs()Z

    .line 164
    :cond_0
    new-instance v2, Ljava/io/File;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "IMG_"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    const-string v4, ".jpg"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-direct {v2, v1, v3}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    return-object v2
.end method


# virtual methods
.method protected onActivityResult(IILandroid/content/Intent;)V
    .locals 5
    .param p1, "requestCode"    # I
    .param p2, "resultCode"    # I
    .param p3, "data"    # Landroid/content/Intent;

    .line 178
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    .line 179
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    if-nez v0, :cond_0

    return-void

    .line 181
    :cond_0
    const/4 v0, 0x0

    .line 182
    .local v0, "results":[Landroid/net/Uri;
    const/4 v1, -0x1

    const/4 v2, 0x0

    if-ne p2, v1, :cond_3

    .line 183
    const/16 v1, 0x3ea

    const/4 v3, 0x1

    if-ne p1, v1, :cond_1

    .line 184
    iget-object v1, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    if-eqz v1, :cond_3

    new-array v1, v3, [Landroid/net/Uri;

    iget-object v3, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    aput-object v3, v1, v2

    move-object v0, v1

    goto :goto_1

    .line 185
    :cond_1
    const/16 v1, 0x3e9

    if-ne p1, v1, :cond_3

    .line 186
    if-eqz p3, :cond_2

    invoke-virtual {p3}, Landroid/content/Intent;->getDataString()Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_2

    .line 187
    new-array v1, v3, [Landroid/net/Uri;

    invoke-virtual {p3}, Landroid/content/Intent;->getDataString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v3

    aput-object v3, v1, v2

    move-object v0, v1

    goto :goto_1

    .line 188
    :cond_2
    if-eqz p3, :cond_3

    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v1

    if-eqz v1, :cond_3

    .line 189
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v1

    invoke-virtual {v1}, Landroid/content/ClipData;->getItemCount()I

    move-result v1

    .line 190
    .local v1, "count":I
    new-array v0, v1, [Landroid/net/Uri;

    .line 191
    const/4 v3, 0x0

    .local v3, "i":I
    :goto_0
    if-ge v3, v1, :cond_3

    .line 192
    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v4

    invoke-virtual {v4, v3}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v4

    invoke-virtual {v4}, Landroid/content/ClipData$Item;->getUri()Landroid/net/Uri;

    move-result-object v4

    aput-object v4, v0, v3

    .line 191
    add-int/lit8 v3, v3, 0x1

    goto :goto_0

    .line 197
    .end local v1    # "count":I
    .end local v3    # "i":I
    :cond_3
    :goto_1
    iget-object v1, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    invoke-interface {v1, v0}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 198
    const/4 v1, 0x0

    iput-object v1, p0, Lcom/example/tiku/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    .line 199
    iput-object v1, p0, Lcom/example/tiku/MainActivity;->cameraImageUri:Landroid/net/Uri;

    .line 200
    iput-boolean v2, p0, Lcom/example/tiku/MainActivity;->isCaptureRequest:Z

    .line 201
    return-void
.end method

.method public onBackPressed()V
    .locals 1

    .line 205
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_0

    .line 206
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->goBack()V

    goto :goto_0

    .line 208
    :cond_0
    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    .line 210
    :goto_0
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .locals 5
    .param p1, "savedInstanceState"    # Landroid/os/Bundle;

    .line 44
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 45
    sget v0, Lcom/example/tiku/R$layout;->activity_main:I

    invoke-virtual {p0, v0}, Lcom/example/tiku/MainActivity;->setContentView(I)V

    .line 47
    sget v0, Lcom/example/tiku/R$id;->webview:I

    invoke-virtual {p0, v0}, Lcom/example/tiku/MainActivity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/webkit/WebView;

    iput-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    .line 48
    sget v0, Lcom/example/tiku/R$id;->progress:I

    invoke-virtual {p0, v0}, Lcom/example/tiku/MainActivity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ProgressBar;

    iput-object v0, p0, Lcom/example/tiku/MainActivity;->progressBar:Landroid/widget/ProgressBar;

    .line 50
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object v0

    .line 51
    .local v0, "settings":Landroid/webkit/WebSettings;
    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 52
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 53
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setDatabaseEnabled(Z)V

    .line 54
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 55
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    .line 56
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setLoadWithOverviewMode(Z)V

    .line 57
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setUseWideViewPort(Z)V

    .line 58
    const/4 v2, 0x0

    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V

    .line 59
    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setAllowUniversalAccessFromFileURLs(Z)V

    .line 60
    const/4 v1, -0x1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setCacheMode(I)V

    .line 61
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0}, Landroid/webkit/WebSettings;->getUserAgentString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, " TikuHelper/1.0"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/webkit/WebSettings;->setUserAgentString(Ljava/lang/String;)V

    .line 63
    iget-object v1, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v2, Lcom/example/tiku/MainActivity$1;

    invoke-direct {v2, p0}, Lcom/example/tiku/MainActivity$1;-><init>(Lcom/example/tiku/MainActivity;)V

    invoke-virtual {v1, v2}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 84
    iget-object v1, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v2, Lcom/example/tiku/MainActivity$2;

    invoke-direct {v2, p0}, Lcom/example/tiku/MainActivity$2;-><init>(Lcom/example/tiku/MainActivity;)V

    invoke-virtual {v1, v2}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    new-instance v3, Lcom/example/tiku/StatusBridge;

    invoke-direct {v3, p0}, Lcom/example/tiku/StatusBridge;-><init>(Landroid/app/Activity;)V

    const-string v4, "AndroidBridge"

    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, v3, v4}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    .line 155
    iget-object v1, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    const-string v2, "file:///android_asset/index.html"

    invoke-virtual {v1, v2}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 156
    return-void
.end method

.method protected onDestroy()V
    .locals 1

    .line 214
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    .line 215
    iget-object v0, p0, Lcom/example/tiku/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V

    .line 217
    :cond_0
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    .line 218
    return-void
.end method
