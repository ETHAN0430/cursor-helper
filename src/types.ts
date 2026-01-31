import * as vscode from 'vscode';

// ==================== 类型定义 ====================
export interface FileWriteResult {
    skipped: number;
    written: number;
}

export interface WorkspaceProcessResult {
    success: boolean;
    folderName: string;
}

export interface ExtensionState {
    extensionPath: string;
    extensionContext: vscode.ExtensionContext;
    outputChannel: vscode.OutputChannel;
}

export type IgnoreFileKind = 'gitignore' | 'cursorignore';

export interface IgnoreUpdateResult {
    status: 'created' | 'updated' | 'skipped' | 'failed';
    kind: IgnoreFileKind;
    error?: string;
}

export interface IgnoreTarget {
    rootPath: string;
    folderName: string;
}

