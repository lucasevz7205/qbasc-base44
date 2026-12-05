import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/qb/AppShell";
import { PageHeader } from "@/components/qb/navigation/PageHeader";
import { Panel } from "@/components/qb/core/Panel";
import { Button } from "@/components/qb/core/Button";
import { Icon } from "@/components/qb/core/Icon";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/connect")({
  component: ConnectPage,
});

function ConnectPage() {
  const [serverUrl, setServerUrl] = useState("");

  useEffect(() => {
    setServerUrl(new URL("/api/mcp", window.location.origin).toString());
  }, []);

  const copyUrl = () => {
    navigator.clipboard.writeText(serverUrl);
    toast.success("URL copiada para a área de transferência.");
  };

  const claudeUrl = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent("Quebrando a Banca")}&connectorUrl=${encodeURIComponent(serverUrl)}`;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl py-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <PageHeader 
          title="Conectar Assistente de IA" 
          description="Configure seu assistente preferido para interagir com seus mapas, questões e notas do Quebrando a Banca através do protocolo MCP."
        />

        <Panel className="space-y-6">
          <div className="space-y-2">
            <h2 className="font-heading font-semibold text-xl text-primary">URL do Servidor MCP</h2>
            <p className="text-muted text-sm">Copie esta URL para adicionar o servidor ao seu assistente.</p>
            <div className="flex items-center gap-2 mt-2">
              <code className="flex-1 bg-surface-sunken border border-border/50 rounded-lg p-3 text-sm font-mono text-qb-gold-bright overflow-x-auto whitespace-nowrap">
                {serverUrl || "Carregando URL..."}
              </code>
              <Button variant="secondary" icon="copy" onClick={copyUrl}>
                Copiar
              </Button>
            </div>
          </div>
        </Panel>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          <Panel className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border/50 pb-3">
              <div className="w-8 h-8 rounded-full bg-surface-sunken flex items-center justify-center border border-border/50">
                <span className="font-heading font-semibold text-qb-gold">C</span>
              </div>
              <h3 className="font-heading font-semibold text-lg">Claude</h3>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-text-secondary marker:text-qb-gold">
              <li>Clique no botão abaixo para abrir as configurações do Claude.</li>
              <li>O nome e a URL já estarão preenchidos (cole a URL se necessário).</li>
              <li>Clique em <strong>Add</strong>.</li>
              <li>Faça login na tela de autorização que abrir e aprove o acesso.</li>
              <li>Sempre recarregue a aba do Claude caso ferramentas novas sejam adicionadas no app.</li>
            </ol>
            <div className="pt-2">
              <Button as="a" href={claudeUrl} target="_blank" rel="noopener noreferrer" variant="primary" iconRight="arrow-right" fullWidth>
                Adicionar ao Claude
              </Button>
            </div>
          </Panel>

          <Panel className="space-y-4">
             <div className="flex items-center gap-3 border-b border-border/50 pb-3">
              <div className="w-8 h-8 rounded-full bg-surface-sunken flex items-center justify-center border border-border/50">
                <span className="font-heading font-semibold text-qb-gold">G</span>
              </div>
              <h3 className="font-heading font-semibold text-lg">ChatGPT</h3>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-text-secondary marker:text-qb-gold">
              <li>No app desktop do ChatGPT, abra as <strong>Settings</strong> e escolha <strong>Plugins</strong>.</li>
              <li>Abra a aba <strong>MCPs</strong> e clique em <strong>Add server</strong>.</li>
              <li>Dê um nome e mude Type para <strong>Streamable HTTP</strong>.</li>
              <li>Cole a URL do servidor acima e clique em Save.</li>
              <li>Reinicie o ChatGPT, ative o servidor e autorize o acesso com sua conta.</li>
            </ol>
          </Panel>
          
           <Panel className="space-y-4">
             <div className="flex items-center gap-3 border-b border-border/50 pb-3">
              <div className="w-8 h-8 rounded-full bg-surface-sunken flex items-center justify-center border border-border/50">
                <span className="font-heading font-semibold text-qb-gold">{'<'}</span>
              </div>
              <h3 className="font-heading font-semibold text-lg">Cursor</h3>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-text-secondary marker:text-qb-gold">
              <li>No Cursor, vá em <strong>Customize</strong> e abra a aba <strong>MCPs</strong>.</li>
              <li>Clique em <strong>New MCP Server</strong> para abrir o <code className="text-xs text-qb-gold-bright">mcp.json</code>.</li>
              <li>Adicione uma entrada onde a <code className="text-xs text-qb-gold-bright">url</code> é a URL do servidor acima.</li>
              <li>Salve o arquivo e ative a chave do servidor.</li>
              <li>Autorize o acesso quando solicitado.</li>
            </ol>
          </Panel>
          
           <Panel className="space-y-4">
             <div className="flex items-center gap-3 border-b border-border/50 pb-3">
              <div className="w-8 h-8 rounded-full bg-surface-sunken flex items-center justify-center border border-border/50">
                <Icon name="network" size={16} color="var(--qb-gold)" />
              </div>
              <h3 className="font-heading font-semibold text-lg">Outros Assistentes</h3>
            </div>
            <p className="text-sm text-text-secondary mb-2">Para qualquer outro assistente de IA que suporte MCP:</p>
            <ol className="list-decimal list-inside space-y-2 text-sm text-text-secondary marker:text-qb-gold">
              <li>Adicione a URL acima como um servidor MCP do tipo <strong>Streamable HTTP</strong> ou <strong>SSE (Server-Sent Events)</strong>.</li>
              <li>Siga o link de autorização (OAuth) para conectar sua conta.</li>
              <li>Reinicie o assistente para que ele carregue as ferramentas.</li>
            </ol>
          </Panel>
        </div>
      </div>
    </AppShell>
  );
}