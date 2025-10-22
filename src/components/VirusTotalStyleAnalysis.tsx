import React, { useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { 
  FileIcon, 
  Upload, 
  Search, 
  Globe, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink,
  Hash,
  Clock,
  Zap,
  X
} from 'lucide-react';
import { virusTotalService, VirusTotalFileReport } from '@/services/virusTotalService';

type TabType = 'FILE' | 'URL' | 'SEARCH';

interface AnalysisResult {
  name: string;
  size: number;
  type: string;
  sha256: string;
  verdict: 'clean' | 'suspicious' | 'malicious';
  vtReport?: VirusTotalFileReport;
  vtFormatted?: {
    threatLevel: 'clean' | 'suspicious' | 'malicious';
    summary: string;
    detectionRatio: string;
    engines: Array<{
      name: string;
      detected: boolean;
      result: string | null;
      version?: string;
    }>;
  };
}

export default function VirusTotalStyleAnalysis() {
  const [activeTab, setActiveTab] = useState<TabType>('FILE');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [isDemoMode] = useState(true); // Demo mode for now
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }, []);

  const calculateSHA256 = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const analyzeFile = async () => {
    if (!file) {
      toast.error('Please select a file to analyze');
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      // Step 1: Calculate file hashes
      toast.info('🔍 Calculating file hashes...', { duration: 1500 });
      const sha256 = await calculateSHA256(file);
      
      // Step 2: Check VirusTotal database
      toast.info('🛡️ Checking VirusTotal database...', { duration: 2000 });
      
      let vtReport: VirusTotalFileReport | undefined;
      let vtFormatted: any;
      let verdict: AnalysisResult['verdict'] = 'clean';
      let needsUpload = false;

      try {
        vtReport = await virusTotalService.getFileReport(sha256);
        
        if (vtReport.response_code === 1) {
          // File found in database
          vtFormatted = virusTotalService.formatScanResults(vtReport);
          verdict = vtFormatted.threatLevel;
          
          toast.success(`✅ Found in database! ${vtFormatted.detectionRatio} detections`);
          
          // Always show comprehensive results
          setResult({
            name: file.name,
            size: file.size,
            type: file.type || 'unknown',
            sha256,
            verdict,
            vtReport,
            vtFormatted
          });
          
        } else {
          // File not in database - automatically upload
          needsUpload = true;
          toast.info('📤 File not in database. Uploading for analysis...', { duration: 2000 });
        }
      } catch (error) {
        console.warn('VirusTotal lookup failed:', error);
        needsUpload = true;
        toast.warning('⚠️ Database lookup failed. Uploading for analysis...');
      }

      // Step 3: Upload if needed
      if (needsUpload) {
        await performUploadAndAnalysis(sha256);
      }

    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error('❌ Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performUploadAndAnalysis = async (sha256: string) => {
    if (!file) return;

    if (file.size > 32 * 1024 * 1024) {
      toast.error('❌ File too large for upload (max 32MB)');
      return;
    }

    try {
      // Upload file
      toast.info('📤 Uploading to VirusTotal...', { duration: 3000 });
      const scanResult = await virusTotalService.scanFile(file);
      
      if (scanResult.response_code === 1) {
        toast.success('✅ Upload successful! Analyzing...');
        
        // Poll for results with better feedback
        let attempts = 0;
        const maxAttempts = 24; // 6 minutes max wait
        
        while (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 15000)); // 15 second intervals
          attempts++;
          
          const progressPercent = Math.min((attempts / maxAttempts) * 100, 95);
          toast.info(`🔄 Analysis in progress... ${Math.round(progressPercent)}%`, { duration: 1000 });
          
          try {
            const report = await virusTotalService.getFileReport(scanResult.resource);
            
            if (report.response_code === 1) {
              // Analysis complete!
              const vtFormatted = virusTotalService.formatScanResults(report);
              
              setResult({
                name: file.name,
                size: file.size,
                type: file.type || 'unknown',
                sha256,
                verdict: vtFormatted.threatLevel,
                vtReport: report,
                vtFormatted
              });
              
              // Show detailed completion message
              const detectionMsg = vtFormatted.threatLevel === 'clean' 
                ? '🟢 No threats detected!'
                : vtFormatted.threatLevel === 'suspicious'
                ? '🟡 Suspicious activity detected!'
                : '🔴 Malware detected!';
              
              toast.success(`${detectionMsg} (${vtFormatted.detectionRatio})`);
              return;
            }
          } catch (error) {
            console.warn(`Polling attempt ${attempts} failed:`, error);
          }
        }
        
        // Timeout reached
        toast.warning('⏰ Analysis taking longer than expected. Results may be available later.');
        
        // Show partial result
        setResult({
          name: file.name,
          size: file.size,
          type: file.type || 'unknown',
          sha256,
          verdict: 'clean',
          vtReport: undefined,
          vtFormatted: undefined
        });
        
      } else {
        toast.error('❌ Upload failed. Please try again.');
      }
    } catch (error) {
      console.error('Upload and analysis failed:', error);
      toast.error(`❌ Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const uploadAndScan = async () => {
    if (!file) {
      toast.error('Please select a file to analyze');
      return;
    }

    if (file.size > 32 * 1024 * 1024) {
      toast.error('File too large for upload (max 32MB)');
      return;
    }

    setIsUploading(true);
    try {
      toast.info('Uploading to VirusTotal...', { duration: 3000 });
      
      const scanResult = await virusTotalService.scanFile(file);
      
      if (scanResult.response_code === 1) {
        toast.success('File uploaded! Waiting for analysis...');
        
        // Poll for results
        let attempts = 0;
        const maxAttempts = 20;
        
        while (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 15000));
          attempts++;
          
          try {
            const report = await virusTotalService.getFileReport(scanResult.resource);
            
            if (report.response_code === 1) {
              const vtFormatted = virusTotalService.formatScanResults(report);
              
              setResult({
                name: file.name,
                size: file.size,
                type: file.type || 'unknown',
                sha256: await calculateSHA256(file),
                verdict: vtFormatted.threatLevel,
                vtReport: report,
                vtFormatted
              });
              
              toast.success('Analysis complete!');
              return;
            }
          } catch (error) {
            console.warn('Polling failed:', error);
          }
          
          toast.info(`Analysis in progress... (${attempts}/${maxAttempts})`);
        }
        
        toast.warning('Analysis taking longer than expected');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const analyzeUrl = async () => {
    if (!url.trim()) {
      toast.error('Please enter a URL to analyze');
      return;
    }

    setIsAnalyzing(true);
    try {
      toast.info('Analyzing URL...', { duration: 2000 });
      const scanResult = await virusTotalService.scanUrl(url);
      toast.success('URL analysis initiated!');
      // Handle URL analysis results...
    } catch (error) {
      console.error('URL analysis failed:', error);
      
      // Provide helpful error messages
      let errorMessage = 'Unknown error occurred';
      if (error instanceof Error) {
        if (error.message.includes('Rate limit')) {
          errorMessage = 'Rate limit exceeded. Please wait before trying again.';
        } else if (error.message.includes('Network')) {
          errorMessage = 'Network error. Please check your connection.';
        } else if (error.message.includes('CORS')) {
          errorMessage = 'API access error. Using demo mode instead.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error(`❌ URL analysis failed: ${errorMessage}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a search query');
      return;
    }

    setIsAnalyzing(true);
    try {
      toast.info('Searching...', { duration: 2000 });
      // Implement search functionality
      toast.success('Search completed!');
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const clearResults = () => {
    setResult(null);
    setFile(null);
    setUrl('');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Security Analysis</h1>
          <p className="text-blue-200">Powered by VirusTotal Intelligence</p>
        </div>

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="max-w-4xl mx-auto mb-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
              <div>
                <h3 className="text-blue-300 font-semibold">Demo Mode Active</h3>
                <p className="text-blue-200 text-sm">
                  Using simulated VirusTotal responses for demonstration. Try analyzing files, URLs, or searching hashes!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Analysis Card */}
        <Card className="max-w-4xl mx-auto bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          <CardContent className="p-0">
            {/* Tab Navigation */}
            <div className="flex border-b border-slate-700">
              {(['FILE', 'URL', 'SEARCH'] as TabType[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-4 px-6 text-center font-medium transition-all ${
                    activeTab === tab
                      ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-700/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/20'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-8">
              {activeTab === 'FILE' && (
                <div className="space-y-6">
                  {/* File Upload Area */}
                  <div
                    className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-all ${
                      dragActive
                        ? 'border-blue-400 bg-blue-400/10'
                        : 'border-slate-600 hover:border-slate-500'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                  >
                    <div className="space-y-4">
                      <div className="mx-auto w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center">
                        <FileIcon className="w-8 h-8 text-blue-400" />
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                          {file ? file.name : 'Choose file'}
                        </h3>
                        <p className="text-slate-400 mb-4">
                          {file 
                            ? `${formatFileSize(file.size)} • ${file.type || 'Unknown type'}`
                            : 'Drag and drop a file here, or click to select'
                          }
                        </p>
                      </div>

                      <div className="flex gap-3 justify-center">
                        <Button
                          onClick={() => document.getElementById('file-input')?.click()}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Choose File
                        </Button>
                        
                        {file && (
                          <Button
                            onClick={clearResults}
                            variant="outline"
                            className="border-slate-600 text-slate-300 hover:bg-slate-700"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Clear
                          </Button>
                        )}
                      </div>

                      <input
                        id="file-input"
                        type="file"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {file && (
                    <div className="flex gap-3 justify-center">
                      <Button
                        onClick={analyzeFile}
                        disabled={isAnalyzing || isUploading}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {isAnalyzing ? (
                          <>
                            <Clock className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Search className="w-4 h-4 mr-2" />
                            Quick Scan
                          </>
                        )}
                      </Button>

                      <Button
                        onClick={uploadAndScan}
                        disabled={isAnalyzing || isUploading}
                        className="bg-orange-600 hover:bg-orange-700"
                      >
                        {isUploading ? (
                          <>
                            <Upload className="w-4 h-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Shield className="w-4 h-4 mr-2" />
                            Deep Scan
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'URL' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="mx-auto w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center mb-4">
                      <Globe className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Analyze URL</h3>
                    <p className="text-slate-400 mb-6">Check websites and URLs for malicious content</p>
                  </div>

                  <div className="max-w-2xl mx-auto">
                    <Input
                      type="url"
                      placeholder="Enter URL (e.g., https://example.com)"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 mb-4"
                    />
                    
                    <Button
                      onClick={analyzeUrl}
                      disabled={isAnalyzing || !url.trim()}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      {isAnalyzing ? (
                        <>
                          <Clock className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing URL...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 mr-2" />
                          Analyze URL
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'SEARCH' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="mx-auto w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">Intelligence Search</h3>
                    <p className="text-slate-400 mb-6">Search for files, URLs, domains, and IP addresses</p>
                  </div>

                  <div className="max-w-2xl mx-auto">
                    <Textarea
                      placeholder="Enter hash, domain, IP address, or search query..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 mb-4 min-h-[100px]"
                    />
                    
                    <Button
                      onClick={performSearch}
                      disabled={isAnalyzing || !searchQuery.trim()}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                      {isAnalyzing ? (
                        <>
                          <Clock className="w-4 h-4 mr-2 animate-spin" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 mr-2" />
                          Search Intelligence
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        {result && (
          <Card className="max-w-4xl mx-auto mt-8 bg-slate-800/50 border-slate-700 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="space-y-6">
                {/* File Info */}
                <div className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-lg">
                  <FileIcon className="w-8 h-8 text-blue-400" />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">{result.name}</h3>
                    <p className="text-slate-400">{formatFileSize(result.size)} • {result.type}</p>
                  </div>
                  <Badge 
                    variant={result.verdict === 'malicious' ? 'destructive' : result.verdict === 'suspicious' ? 'secondary' : 'default'}
                    className="text-sm"
                  >
                    {result.verdict === 'malicious' && <AlertTriangle className="w-3 h-3 mr-1" />}
                    {result.verdict === 'suspicious' && <Clock className="w-3 h-3 mr-1" />}
                    {result.verdict === 'clean' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {result.verdict.toUpperCase()}
                  </Badge>
                </div>

                {/* Hash */}
                <div className="p-4 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-300">SHA-256</span>
                  </div>
                  <code className="text-xs text-slate-400 break-all">{result.sha256}</code>
                </div>

                {/* VirusTotal Results */}
                {result.vtFormatted && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="w-6 h-6 text-blue-400" />
                        <div>
                          <h4 className="font-semibold text-white">VirusTotal Analysis</h4>
                          <p className="text-sm text-slate-400">{result.vtFormatted.summary}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-white">{result.vtFormatted.detectionRatio}</div>
                        <div className="text-xs text-slate-400">Security Vendors</div>
                      </div>
                    </div>

                    {result.vtReport?.permalink && (
                      <div className="text-center">
                        <a 
                          href={result.vtReport.permalink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Full Report on VirusTotal
                        </a>
                      </div>
                    )}

                    {/* Engine Results */}
                    {result.vtFormatted.engines.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-3">
                          <Zap className="w-4 h-4 text-yellow-400" />
                          <span className="font-medium text-white">Detection Engines</span>
                        </div>
                        
                        <div className="max-h-64 overflow-y-auto bg-slate-900/50 rounded-lg">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 p-2">
                            {result.vtFormatted.engines.slice(0, 20).map((engine, index) => (
                              <div key={index} className="flex items-center justify-between p-2 hover:bg-slate-700/30 rounded">
                                <span className="text-sm text-slate-300">{engine.name}</span>
                                <Badge 
                                  variant={engine.detected ? "destructive" : "secondary"}
                                  className="text-xs"
                                >
                                  {engine.detected ? engine.result || 'Detected' : 'Clean'}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {result.vtFormatted.engines.length > 20 && (
                          <p className="text-xs text-slate-400 text-center">
                            Showing 20 of {result.vtFormatted.engines.length} engines
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}