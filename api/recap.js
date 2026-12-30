// Vercel's native Request/Response handler reuses the same recap implementation.
import worker from '../worker/index.js';

export default {
  fetch(request) {
    return worker.fetch(request, {}, {});
  }
};
