import * as vscode from 'vscode';
import { OUTPUT_CHANNEL_NAME } from './constants';
import { ExtensionState } from './types';

// ==================== 全局状态管理 ====================
let extensionState: ExtensionState | undefined;

/**
 * 初始化扩展状态
 */
export function initializeExtensionState(context: vscode.ExtensionContext): void {
    const outputChannel = vscode.window.createOutputChannel(OUTPUT_CHANNEL_NAME);
    extensionState = {
        extensionPath: context.extensionPath,
        extensionContext: context,
        outputChannel,
    };
}

/**
 * 获取扩展状态
 */
export function getExtensionState(): ExtensionState {
    if (!extensionState) {
        throw new Error('扩展状态未初始化');
    }
    return extensionState;
}

/**
 * 清理扩展状态
 */
export function cleanupExtensionState(): void {
    if (extensionState?.outputChannel) {
        extensionState.outputChannel.dispose();
    }
    extensionState = undefined;
}

