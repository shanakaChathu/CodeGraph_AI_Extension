import * as vscode from 'vscode';
import fetch = require('node-fetch');

export function activate(context: vscode.ExtensionContext) {
  console.log('✅ CodeGraph.AI extension activated!');

  // Register the main command
  const disposable = vscode.commands.registerCommand('codegraph-ai.runAgent', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage('Please open a file or project before running CodeGraph.AI.');
      return;
    }

    // Ask user for the Jira ID
    const jira_id = await vscode.window.showInputBox({
      prompt: 'Enter the Jira ID (e.g., JIRA-123)',
      placeHolder: 'JIRA-123'
    });
    if (!jira_id) {return;}

    // Ask for branch name
    const branch_name = await vscode.window.showInputBox({
      prompt: 'Enter the target branch name (e.g., feature/new-module)',
      placeHolder: 'feature/new-module'
    });
    if (!branch_name) {return;}

    // Get the current workspace path (repo path)
    const repo_path = vscode.workspace.rootPath || '';
    if (!repo_path) {
      vscode.window.showErrorMessage('No workspace found. Please open your project folder.');
      return;
    }

    vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: '🚀 Running CodeGraph.AI Agent...',
      cancellable: false
    }, async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/run-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            repo_path: repo_path,
            branch_name: branch_name,
            jira_id: jira_id
          })
        });

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        // Display result in a nice VS Code message box
        vscode.window.showInformationMessage(
          `✅ CodeGraph.AI completed successfully!\nBranch: ${branch_name}\nJira: ${jira_id}\nResponse: ${JSON.stringify(result)}`
        );
      } catch (err: any) {
        vscode.window.showErrorMessage('❌ Error connecting to FastAPI backend: ' + err.message);
      }
    });
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
