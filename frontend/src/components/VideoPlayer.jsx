import { useParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getProject } from '../data/portfolio';

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = getProject(id);
  const videoSrc = project?.video ?? '';
  const projectTitle = project?.title ?? 'Project Video';

  useEffect(() => {
    if (!project) navigate('/Project');
  }, [project, navigate]);

  const back = () => navigate('/Project');

  if (!project) return null;

  if (!videoSrc) {
    return (
      <section className="video-page">
        <div className="container-fluid px-3 px-lg-4 py-4">
          <div className="video-page-shell">
            <header className="video-page-header">
              <p className="video-page-eyebrow mb-2">Portfolio</p>
              <h1 className="video-page-title">{projectTitle}</h1>
              <p className="video-page-subtitle">Video glimpse</p>
            </header>
            <div className="video-page-body video-page-body--empty p-4 p-md-5 text-center">
              <div className="video-page-soon mx-auto">
                <h2 className="video-page-soon-title h4 text-primary mb-3">
                  Video coming soon
                </h2>
                <p className="video-page-soon-text mb-0">
                  A walkthrough for <strong>{projectTitle}</strong> is on the way.
                </p>
              </div>
            </div>
            <footer className="video-page-footer">
              <button
                type="button"
                className="btn btn-primary text-dark fw-semibold px-4"
                onClick={back}
              >
                Back to projects
              </button>
            </footer>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="video-page">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="video-page-shell">
          <header className="video-page-header">
            <p className="video-page-eyebrow mb-2">Portfolio</p>
            <h1 className="video-page-title">{projectTitle}</h1>
            <p className="video-page-subtitle">Video glimpse</p>
          </header>
          <div className="video-page-body p-0 bg-black">
            <div className="ratio ratio-16x9">
              <video
                src={videoSrc}
                title={`${projectTitle} video`}
                controls
                className="w-100 h-100"
                style={{
                  objectFit: 'contain',
                  backgroundColor: '#000',
                }}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
          <footer className="video-page-footer">
            <button
              type="button"
              className="btn btn-primary text-dark fw-semibold px-4"
              onClick={back}
            >
              Back to projects
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
};

export default VideoPlayer;
