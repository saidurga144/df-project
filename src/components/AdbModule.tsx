import React, { useState } from 'react';
import useWebAdb from '@/hooks/useWebAdb';
import { Button } from '@/components/ui/button';

export default function AdbModule() {
  const { connect, disconnect, connected, busy, logs, runShell } = useWebAdb();
  const [cmd, setCmd] = useState('uname -a');

  return (
    <div className="p-4 rounded bg-[#0f1631] border" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
      <div className="flex gap-2 items-center mb-3">
        <Button onClick={() => connect()} disabled={busy || connected}>Connect</Button>
        <Button onClick={() => disconnect()} disabled={!connected}>Disconnect</Button>
        <input className="ml-2 p-2 bg-transparent border rounded" value={cmd} onChange={e => setCmd(e.target.value)} />
        <Button onClick={() => runShell(cmd)} disabled={!connected || busy}>Run</Button>
      </div>
      <div className="text-xs font-mono h-40 overflow-auto p-2 bg-[#060814] rounded" style={{ color: '#cbd5e1' }}>
        {logs.length === 0 ? <div className="opacity-60">No logs yet</div> : logs.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
}
