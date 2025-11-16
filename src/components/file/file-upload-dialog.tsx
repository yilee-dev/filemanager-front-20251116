// src/components/file/FileUploadDialog.tsx
import { useState } from "react";
import { useUploadFileMutation } from "@/hooks/mutations/use-file-mutation";
import { FileType } from "@/types/file";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, UploadCloud } from "lucide-react";

interface FileUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderId: number;
}

export function FileUploadDialog({
  open,
  onOpenChange,
  folderId,
}: FileUploadDialogProps) {
  const uploadMutation = useUploadFileMutation();

  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<FileType>("NORMAL");

  const [platform, setPlatform] = useState("Windows");
  const [processName, setProcessName] = useState("");
  const [installPath, setInstallPath] = useState("");
  const [commandLine, setCommandLine] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  const reset = () => {
    setFile(null);
    setFileType("NORMAL");
    setPlatform("Windows");
    setProcessName("");
    setInstallPath("");
    setCommandLine("");
    setDownloadUrl("");
  };

  const handleUpload = async () => {
    if (!file) return;

    await uploadMutation.mutateAsync({
      folderId,
      file,
      fileType,
      platform:
        fileType === "INSTALL" || fileType === "UNINSTALL"
          ? platform
          : undefined,
      processName:
        fileType === "INSTALL" || fileType === "UNINSTALL"
          ? processName || undefined
          : undefined,
      installPath:
        fileType === "INSTALL" || fileType === "UNINSTALL"
          ? installPath || undefined
          : undefined,
      commandLine:
        fileType === "INSTALL" || fileType === "UNINSTALL"
          ? commandLine || undefined
          : undefined,
    });

    reset();
    onOpenChange(false);
  };

  const isArtifactType = fileType === "INSTALL" || fileType === "UNINSTALL";

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) reset();
        onOpenChange(open);
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>파일 업로드</DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-6">
          {/* 파일 선택 */}
          <div className="space-y-2">
            <Label>파일</Label>
            <div className="flex items-center gap-2">
              <Input
                type="file"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setFile(f);
                }}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              최대 2GB · 단일 파일 업로드만 지원합니다.
            </p>
          </div>

          {/* 파일 타입 탭 */}
          <div className="space-y-2">
            <Label>파일 타입</Label>
            <Tabs
              value={fileType}
              onValueChange={(v) => setFileType(v as FileType)}
            >
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="NORMAL">NORMAL</TabsTrigger>
                <TabsTrigger value="INSTALL">INSTALL</TabsTrigger>
                <TabsTrigger value="UNINSTALL">UNINSTALL</TabsTrigger>
              </TabsList>

              {/* NORMAL 은 별도 필드 없음 */}
              <TabsContent
                value="NORMAL"
                className="text-muted-foreground pt-3 text-xs"
              >
                일반 파일로 업로드됩니다.
              </TabsContent>

              {/* INSTALL / UNINSTALL artifact 필드 */}
              <TabsContent value="INSTALL" className="pt-3">
                <ArtifactFields
                  platform={platform}
                  processName={processName}
                  installPath={installPath}
                  commandLine={commandLine}
                  downloadUrl={downloadUrl}
                  onPlatformChange={setPlatform}
                  onProcessNameChange={setProcessName}
                  onInstallPathChange={setInstallPath}
                  onCommandLineChange={setCommandLine}
                  onDownloadUrlChange={setDownloadUrl}
                />
              </TabsContent>
              <TabsContent value="UNINSTALL" className="pt-3">
                <ArtifactFields
                  platform={platform}
                  processName={processName}
                  installPath={installPath}
                  commandLine={commandLine}
                  downloadUrl={downloadUrl}
                  onPlatformChange={setPlatform}
                  onProcessNameChange={setProcessName}
                  onInstallPathChange={setInstallPath}
                  onCommandLineChange={setCommandLine}
                  onDownloadUrlChange={setDownloadUrl}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
          >
            취소
          </Button>
          <Button
            disabled={!file || uploadMutation.isPending}
            onClick={handleUpload}
          >
            {uploadMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="mr-2 h-4 w-4" />
            )}
            업로드
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ArtifactFieldsProps {
  platform: string;
  processName: string;
  installPath: string;
  commandLine: string;
  downloadUrl: string;
  onPlatformChange: (v: string) => void;
  onProcessNameChange: (v: string) => void;
  onInstallPathChange: (v: string) => void;
  onCommandLineChange: (v: string) => void;
  onDownloadUrlChange: (v: string) => void;
}

function ArtifactFields(props: ArtifactFieldsProps) {
  const {
    platform,
    processName,
    installPath,
    commandLine,
    downloadUrl,
    onPlatformChange,
    onProcessNameChange,
    onInstallPathChange,
    onCommandLineChange,
    onDownloadUrlChange,
  } = props;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-2">
        <Label>Platform</Label>
        <Input
          value={platform}
          onChange={(e) => onPlatformChange(e.target.value)}
          placeholder="예: Windows"
        />
      </div>
      <div className="space-y-2">
        <Label>Process Name</Label>
        <Input
          value={processName}
          onChange={(e) => onProcessNameChange(e.target.value)}
          placeholder="예: process.exe"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label>Install Path</Label>
        <Input
          value={installPath}
          onChange={(e) => onInstallPathChange(e.target.value)}
          placeholder="예: C:\Program Files\MyApp"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label>Command Line</Label>
        <Input
          value={commandLine}
          onChange={(e) => onCommandLineChange(e.target.value)}
          placeholder="예: /S /quiet"
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label>Download URL</Label>
        <Input
          value={downloadUrl}
          onChange={(e) => onDownloadUrlChange(e.target.value)}
          placeholder="https://example.com/setup.exe"
        />
      </div>
    </div>
  );
}
