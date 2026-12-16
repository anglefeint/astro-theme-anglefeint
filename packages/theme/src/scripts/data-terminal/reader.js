import readerStyles from '../../styles/data-terminal/reader.css?inline';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { mountReader as mountRuntime } from './reader-runtime.js';
export function mountReader(options) {
  mountRuntime(options, { readerStyles, workerUrl });
}
