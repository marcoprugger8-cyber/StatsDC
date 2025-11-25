
import React, { useState, useEffect, useRef } from 'react';
import { DownloadIcon, XCircleIcon, ShareIcon, ZapIcon, MinusIcon, FlameIcon, ShieldIcon, CrosshairIcon } from './icons';

interface ShareCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'match' | 'player' | 'fixture' | 'award';
    data: any;
}

type AspectRatio = 'story' | 'post' | 'square';
type Theme = 'classic' | 'brutal' | 'shard';

const FORMATS: Record<AspectRatio, { width: number; height: number; label: string; icon: React.ReactNode }> = {
    story: { width: 1080, height: 1920, label: 'Story (9:16)', icon: <div className="w-3 h-5 border border-current rounded-sm" /> },
    post: { width: 1080, height: 1350, label: 'Post (4:5)', icon: <div className="w-4 h-5 border border-current rounded-sm" /> },
    square: { width: 1080, height: 1080, label: 'Square (1:1)', icon: <div className="w-4 h-4 border border-current rounded-sm" /> },
};

const THEMES: Record<Theme, { label: string; icon: React.ReactNode; bgClass: string }> = {
    classic: { label: 'Inferno', icon: <FlameIcon className="w-4 h-4"/>, bgClass: 'bg-gradient-to-br from-slate-900 via-red-900 to-black' },
    brutal: { label: 'Brutal', icon: <ShieldIcon className="w-4 h-4"/>, bgClass: 'bg-zinc-950 border-l-8 border-red-600' },
    shard: { label: 'Shard', icon: <CrosshairIcon className="w-4 h-4"/>, bgClass: 'bg-black bg-[linear-gradient(135deg,#000000_25%,#1a0505_50%,#000000_75%)]' },
};

// --- DRAWING HELPERS ---

const loadBase64Image = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (e) => reject(e);
        img.src = src;
    });
};

export const ShareCardModal: React.FC<ShareCardModalProps> = ({ isOpen, onClose, type, data }) => {
    const [format, setFormat] = useState<AspectRatio>('story');
    const [theme, setTheme] = useState<Theme>('classic');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!isOpen) {
            setPreviewUrl(null);
            setIsGenerating(false);
            setTheme('classic'); // Reset to default
        }
    }, [isOpen]);

    const draw = async () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        setIsGenerating(true);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { width, height } = FORMATS[format];
        canvas.width = width;
        canvas.height = height;

        const centerX = width / 2;
        const centerY = height / 2;
        const isSquare = format === 'square';
        const isPost = format === 'post';

        // --- GLOBAL VARIABLES & FONTS ---
        const fontPrimary = '"Inter", sans-serif';
        const redColor = '#ef4444'; // Red-500
        const brightRed = '#ff0000';
        const darkRedColor = '#450a0a'; // Red-950
        const whiteColor = '#ffffff';
        const offWhite = '#e4e4e7';
        
        // --- BACKGROUND RENDERING ---
        
        if (theme === 'classic') {
            // 1. CLASSIC / INFERNO STYLE
            const gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, '#020617'); // Slate-950
            gradient.addColorStop(0.4, '#250202'); // Very Dark Red/Black
            gradient.addColorStop(1, '#7f1d1d'); // Red-900
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);

            // Diagonal Shape
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(width * 0.8, -100);
            ctx.lineTo(width + 100, -100);
            ctx.lineTo(width * 0.4, height + 100);
            ctx.lineTo(width * 0.2, height + 100);
            ctx.closePath();
            ctx.fillStyle = 'rgba(220, 38, 38, 0.1)'; 
            ctx.fill();
            ctx.restore();

            // Subtle Particles
            for(let i=0; i<60; i++) {
                ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
                ctx.fillRect(Math.random() * width, Math.random() * height, Math.random() * 4, Math.random() * 4);
            }

        } else if (theme === 'brutal') {
            // 2. BRUTAL STYLE (Heavy Industrial)
            ctx.fillStyle = '#09090b'; // Zinc-950
            ctx.fillRect(0, 0, width, height);

            // Noise Texture Simulation
            for (let i = 0; i < 5000; i++) {
                ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.03})`;
                ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2);
            }

            // Massive Red Blocks
            ctx.fillStyle = redColor;
            
            // Top Left Block
            ctx.fillRect(0, 0, 80, height * 0.4);
            // Bottom Right Block
            ctx.fillRect(width - 80, height * 0.6, 80, height * 0.4);
            
            // Angled Stripe
            ctx.beginPath();
            ctx.moveTo(width, 0);
            ctx.lineTo(width - 300, 0);
            ctx.lineTo(300, height);
            ctx.lineTo(0, height);
            ctx.closePath();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.05)';
            ctx.fill();

            // Heavy Border
            ctx.lineWidth = 20;
            ctx.strokeStyle = '#18181b'; // Zinc-900
            ctx.strokeRect(0,0,width,height);

        } else if (theme === 'shard') {
            // 3. SHARD STYLE (Sharp Geometry)
            ctx.fillStyle = '#000000'; // Pure Black
            ctx.fillRect(0, 0, width, height);

            // Shards
            const drawShard = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: string) => {
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.lineTo(x3, y3);
                ctx.closePath();
                ctx.fillStyle = color;
                ctx.fill();
            };

            // Dynamic Red Shards
            drawShard(0, 0, width, 0, width*0.7, height*0.4, '#450a0a'); // Top Dark
            drawShard(width, height, 0, height, width*0.3, height*0.6, '#450a0a'); // Bottom Dark
            
            drawShard(0, height*0.2, width*0.4, 0, 0, 0, 'rgba(220, 38, 38, 0.3)'); // Top Left Red
            drawShard(width, height*0.8, width*0.6, height, width, height, 'rgba(220, 38, 38, 0.3)'); // Bottom Right Red

            // Center Slash
            ctx.beginPath();
            ctx.moveTo(width * 0.8, 0);
            ctx.lineTo(width, 0);
            ctx.lineTo(width * 0.2, height);
            ctx.lineTo(0, height);
            ctx.closePath();
            ctx.fillStyle = 'rgba(255, 0, 0, 0.05)';
            ctx.fill();
        }

        // --- CONTENT RENDERING ---

        if (type === 'match' || type === 'fixture') {
            const isMatch = type === 'match';
            let homeScore = 0, awayScore = 0, homeWon = false, awayWon = false;

            if (isMatch) {
                homeScore = Number(data.legs_home);
                awayScore = Number(data.legs_away);
                homeWon = homeScore > awayScore;
                awayWon = awayScore > homeScore;
            }

            // Layout Vars
            let scoreFontSize = 400;
            let teamBaseFontSize = 90;
            let textVerticalOffset = height * 0.22; 
            let scoreYOffsetTop = -20;
            let scoreYOffsetBottom = 40;

            if (isSquare) {
                scoreFontSize = 250;
                teamBaseFontSize = 70;
                textVerticalOffset = height * 0.25;
                scoreYOffsetTop = -10;
                scoreYOffsetBottom = 20;
            } else if (isPost) {
                scoreFontSize = 300;
                teamBaseFontSize = 75;
                textVerticalOffset = height * 0.24;
                scoreYOffsetTop = -15;
                scoreYOffsetBottom = 30;
            }
            
            // --- SEPARATOR ---
            if (isMatch) {
                ctx.save();
                
                if (theme === 'brutal') {
                    // Brutal Separator: Massive solid line
                    ctx.fillStyle = redColor;
                    ctx.fillRect(centerX - (width * 0.4), centerY - 10, width * 0.8, 20);
                } else if (theme === 'shard') {
                    // Shard Separator: Sharp Slash
                    ctx.beginPath();
                    ctx.moveTo(centerX - 100, centerY + 10);
                    ctx.lineTo(centerX + 100, centerY - 10);
                    ctx.strokeStyle = redColor;
                    ctx.lineWidth = 6;
                    ctx.lineCap = 'butt';
                    ctx.shadowColor = redColor;
                    ctx.shadowBlur = 15;
                    ctx.stroke();
                } else {
                    // Classic
                    ctx.strokeStyle = whiteColor;
                    ctx.lineWidth = 6;
                    ctx.shadowColor = redColor;
                    ctx.shadowBlur = 10;
                    ctx.beginPath();
                    ctx.moveTo(centerX - (width * 0.15), centerY);
                    ctx.lineTo(centerX + (width * 0.15), centerY);
                    ctx.stroke();
                }
                ctx.restore();

                // --- SCORES ---
                const fontWeight = '900';
                const fontStyle = (theme === 'classic' || theme === 'shard') ? 'italic' : '';
                ctx.font = `${fontStyle} ${fontWeight} ${scoreFontSize}px ${fontPrimary}`;
                ctx.textAlign = 'center';

                const drawScore = (score: number, x: number, y: number, baseline: CanvasTextBaseline, isWinner: boolean) => {
                    ctx.textBaseline = baseline;
                    
                    if (theme === 'brutal') {
                         ctx.fillStyle = isWinner ? whiteColor : '#3f3f46'; // High contrast
                    } else if (theme === 'shard') {
                         ctx.fillStyle = isWinner ? whiteColor : 'rgba(255,255,255,0.2)';
                         if (isWinner) {
                             ctx.shadowColor = brightRed;
                             ctx.shadowBlur = 30;
                         }
                    } else {
                        // Classic
                        ctx.fillStyle = isWinner ? whiteColor : 'rgba(255, 255, 255, 0.3)';
                        if (isWinner) {
                            ctx.shadowColor = redColor;
                            ctx.shadowBlur = 80;
                        }
                    }
                    
                    ctx.fillText(score.toString(), x, y);
                    ctx.shadowBlur = 0;
                };

                drawScore(homeScore, centerX, centerY + scoreYOffsetTop, 'bottom', homeWon);
                drawScore(awayScore, centerX, centerY + scoreYOffsetBottom, 'top', awayWon);

            } else {
                 // --- FIXTURE VS ---
                 let vsSize = 300;
                 if (theme === 'brutal') vsSize = 250;
                 
                 const fontWeight = '900';
                 ctx.font = `${fontWeight} ${vsSize}px ${fontPrimary}`;
                 ctx.textAlign = 'center';
                 ctx.textBaseline = 'middle';
                 
                 if (theme === 'brutal') {
                     // Brutal Box VS
                     ctx.fillStyle = redColor;
                     ctx.fillRect(centerX - 150, centerY - 100, 300, 200);
                     ctx.fillStyle = '#000';
                     ctx.fillText('VS', centerX, centerY + 10);
                 } else if (theme === 'shard') {
                     ctx.lineWidth = 4;
                     ctx.strokeStyle = redColor;
                     ctx.strokeText('VS', centerX, centerY);
                     
                     ctx.fillStyle = whiteColor;
                     ctx.font = `italic 900 ${vsSize/2}px ${fontPrimary}`;
                     ctx.shadowColor = redColor;
                     ctx.shadowBlur = 30;
                     ctx.fillText('BATTLE', centerX, centerY);
                     ctx.shadowBlur = 0;
                 } else {
                     ctx.fillStyle = redColor;
                     ctx.shadowColor = darkRedColor; 
                     ctx.shadowBlur = 50;
                     ctx.fillText('VS', centerX, centerY);
                     ctx.shadowBlur = 0;
                 }
            }

            // --- TEAM NAMES ---
            const drawTeamName = (name: string, yPos: number, baseline: CanvasTextBaseline, isWinner: boolean) => {
                const maxTeamWidth = width - 120;
                let fontSize = teamBaseFontSize;
                const fontWeight = '900';
                const fontStyle = (theme === 'classic' || theme === 'shard') ? 'italic' : '';
                
                ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontPrimary}`;
                while (ctx.measureText(name).width > maxTeamWidth && fontSize > 40) {
                    fontSize -= 5;
                    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontPrimary}`;
                }

                ctx.textBaseline = baseline;
                
                if (theme === 'brutal') {
                    ctx.fillStyle = isMatch && !isWinner ? '#52525b' : whiteColor;
                } else if (theme === 'shard') {
                    ctx.fillStyle = isMatch && !isWinner ? '#7f1d1d' : whiteColor; 
                    if ((isMatch && isWinner) || !isMatch) {
                        ctx.shadowColor = redColor;
                        ctx.shadowBlur = 20;
                    }
                } else {
                    ctx.fillStyle = (isMatch && !isWinner) ? '#94a3b8' : redColor;
                    if ((isMatch && isWinner) || !isMatch) {
                         ctx.shadowColor = 'black';
                         ctx.shadowBlur = 30;
                    }
                }

                ctx.fillText(name, centerX, yPos);
                ctx.shadowBlur = 0;
            };

            const homeWonState = isMatch ? homeWon : true; 
            const awayWonState = isMatch ? awayWon : true;

            drawTeamName(data.homeTeamName.toUpperCase(), centerY - textVerticalOffset, 'bottom', homeWonState);
            drawTeamName(data.awayTeamName.toUpperCase(), centerY + textVerticalOffset, 'top', awayWonState);

            // --- FOOTER (DATE) ---
            let footerY = height - (height * 0.05);
            ctx.font = `900 ${isSquare ? 24 : 36}px ${fontPrimary}`;
            ctx.textBaseline = 'bottom';
            ctx.textAlign = 'center';
            
            const dateStr = data.date.replace(/-/g, '.');
            
            if (theme === 'brutal') {
                // Brutal Footer: Big Block
                ctx.fillStyle = '#18181b';
                ctx.fillRect(0, height - 120, width, 120);
                ctx.fillStyle = whiteColor;
                ctx.fillText(dateStr, centerX, height - 40);
                // Accent line
                ctx.fillStyle = redColor;
                ctx.fillRect(0, height - 130, width, 10);
            } else if (theme === 'shard') {
                ctx.fillStyle = redColor;
                ctx.shadowColor = redColor;
                ctx.shadowBlur = 15;
                ctx.fillText(`/// ${dateStr} ///`, centerX, footerY);
                ctx.shadowBlur = 0;
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.fillText(dateStr, centerX, footerY);
            }

        } else if (type === 'player' || type === 'award') {
            const player = data.player;
            const isAward = type === 'award';
            
            // Layout Vars
            let avatarRadius = 320;
            let avatarY = centerY - 250;
            let hudHeight = 300;
            let hudBottomMargin = 80;
            let nameBaseFontSize = 160;
            let teamBaseFontSize = 90;
            let textBlockPadding = 60;

            if (isPost) {
                avatarRadius = 240; 
                avatarY = height * 0.33;
                hudHeight = 260;
                hudBottomMargin = 60;
                nameBaseFontSize = 130;
                teamBaseFontSize = 75;
                textBlockPadding = 50;
            } else if (isSquare) {
                avatarRadius = 220;
                avatarY = height * 0.32;
                hudHeight = 220;
                hudBottomMargin = 40;
                nameBaseFontSize = 120;
                teamBaseFontSize = 70;
                textBlockPadding = 40;
            }

            const hudY = height - hudHeight - hudBottomMargin;
            const textBlockBottomY = hudY - textBlockPadding;

             // --- HEADER FOR AWARDS ---
             if (isAward) {
                ctx.font = `900 ${isSquare ? 40 : 50}px ${fontPrimary}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                
                if (theme === 'brutal') {
                    ctx.fillStyle = '#3f3f46';
                } else if (theme === 'shard') {
                    ctx.fillStyle = redColor;
                } else {
                    ctx.fillStyle = whiteColor;
                }
                ctx.fillText('WEEKLY HONORS', centerX, 60);
                
                // Award Title
                const fontStyle = (theme === 'classic' || theme === 'shard') ? 'italic' : '';
                ctx.font = `${fontStyle} 900 ${isSquare ? 120 : 150}px ${fontPrimary}`;
                
                if (theme === 'brutal') {
                    ctx.fillStyle = whiteColor;
                } else {
                    ctx.fillStyle = theme === 'classic' ? '#fbbf24' : whiteColor; 
                    if (theme === 'shard') {
                        ctx.shadowColor = redColor; ctx.shadowBlur = 20;
                    }
                    if (theme === 'classic') {
                        ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 30;
                    }
                }
                ctx.fillText(data.awardName.toUpperCase(), centerX, 110);
                ctx.shadowBlur = 0;
            }

            // --- AVATAR ---
            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
            ctx.closePath();
            
            if (theme === 'brutal') {
                ctx.strokeStyle = '#18181b';
                ctx.lineWidth = 0;
                // No stroke, harsh cut
            } else if (theme === 'shard') {
                ctx.strokeStyle = redColor;
                ctx.shadowColor = redColor;
                ctx.shadowBlur = 40;
                ctx.lineWidth = 10;
                ctx.stroke();
            } else {
                ctx.strokeStyle = isAward ? '#fbbf24' : redColor;
                ctx.shadowColor = isAward ? '#fbbf24' : redColor;
                ctx.shadowBlur = 60;
                ctx.lineWidth = 10;
                ctx.stroke();
            }
            
            // Clip
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
            ctx.clip();

            if (player.avatar) {
                try {
                    const img = await loadBase64Image(`data:image/png;base64,${player.avatar}`);
                    const scale = Math.max((avatarRadius * 2) / img.width, (avatarRadius * 2) / img.height);
                    const drawWidth = img.width * scale;
                    const drawHeight = img.height * scale;
                    const drawX = centerX - drawWidth / 2;
                    const drawY = avatarY - drawHeight / 2;
                    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
                } catch(e) {}
            } else {
                 ctx.fillStyle = '#0a0a0a';
                 ctx.fill();
                 ctx.font = `900 ${avatarRadius}px ${fontPrimary}`;
                 ctx.fillStyle = redColor;
                 ctx.textAlign = 'center';
                 ctx.textBaseline = 'middle';
                 ctx.fillText(player.name.substring(0, 1).toUpperCase(), centerX, avatarY + (avatarRadius * 0.05));
            }
            ctx.restore();

            // --- TEXT BLOCK ---
            ctx.textAlign = 'center';
            
            // Team Name
            const teamNameUpper = data.teamName.toUpperCase();
            let teamFontSize = teamBaseFontSize;
            const maxTeamWidth = width - 100;
            ctx.font = `bold ${teamFontSize}px ${fontPrimary}`;
            while (ctx.measureText(teamNameUpper).width > maxTeamWidth && teamFontSize > 30) {
                teamFontSize -= 5;
                ctx.font = `bold ${teamFontSize}px ${fontPrimary}`;
            }
            
            if (theme === 'brutal') {
                ctx.fillStyle = '#52525b';
            } else if (theme === 'shard') {
                ctx.fillStyle = redColor;
                ctx.shadowColor = redColor; ctx.shadowBlur = 10;
            } else {
                ctx.fillStyle = isAward ? '#fbbf24' : redColor;
            }
            
            ctx.textBaseline = 'bottom';
            ctx.fillText(teamNameUpper, centerX, textBlockBottomY - nameBaseFontSize - 10);
            ctx.shadowBlur = 0;

            // Player Name
            const nameUpper = player.name.toUpperCase();
            let nameFontSize = nameBaseFontSize;
            const fontStyle = (theme === 'classic' || theme === 'shard') ? 'italic' : '';
            const maxNameWidth = width - 60;
            
            ctx.font = `${fontStyle} 900 ${nameFontSize}px ${fontPrimary}`;
            while (ctx.measureText(nameUpper).width > maxNameWidth && nameFontSize > 50) {
                nameFontSize -= 5;
                ctx.font = `${fontStyle} 900 ${nameFontSize}px ${fontPrimary}`;
            }
            ctx.fillStyle = whiteColor;
            if (theme === 'classic') { ctx.shadowColor = 'black'; ctx.shadowBlur = 30; }
            if (theme === 'shard') { ctx.shadowColor = redColor; ctx.shadowBlur = 20; }
            
            ctx.textBaseline = 'bottom';
            ctx.fillText(nameUpper, centerX, textBlockBottomY);
            ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;

            // --- HUD / STATS BOX ---
             if (!isAward) {
                const hudWidth = width - 120;
                const hudMarginX = 60;
                const hudYPos = height - hudHeight - hudBottomMargin;

                // Box Background
                ctx.save();
                if (theme === 'brutal') {
                    ctx.fillStyle = redColor;
                    ctx.fillRect(hudMarginX, hudYPos, hudWidth, hudHeight);
                } else if (theme === 'shard') {
                    ctx.fillStyle = 'rgba(0,0,0,0.8)';
                    ctx.strokeStyle = redColor;
                    ctx.lineWidth = 6;
                    ctx.beginPath();
                    ctx.moveTo(hudMarginX + 40, hudYPos);
                    ctx.lineTo(hudMarginX + hudWidth, hudYPos);
                    ctx.lineTo(hudMarginX + hudWidth - 40, hudYPos + hudHeight);
                    ctx.lineTo(hudMarginX, hudYPos + hudHeight);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                } else {
                    // Classic
                    ctx.fillStyle = 'rgba(10, 10, 10, 0.8)';
                    ctx.strokeStyle = redColor;
                    ctx.lineWidth = 4;
                    ctx.shadowColor = redColor; ctx.shadowBlur = 30;
                    ctx.beginPath();
                    ctx.roundRect(hudMarginX, hudYPos, hudWidth, hudHeight, 30);
                    ctx.fill();
                    ctx.stroke();
                }
                ctx.restore();

                // Stats Text
                const stats = data.stats;
                const drawStat = (label: string, value: string, xPos: number, highlight: boolean) => {
                    ctx.textAlign = 'center';
                    
                    // Value
                    ctx.font = `${fontStyle} 900 ${isSquare?70:80}px ${fontPrimary}`;
                    
                    if (theme === 'brutal') {
                        ctx.fillStyle = 'black'; // Black on Red
                    } else if (theme === 'shard') {
                         ctx.fillStyle = highlight ? redColor : whiteColor;
                         if (highlight) { ctx.shadowColor = redColor; ctx.shadowBlur = 20; }
                    } else {
                        ctx.fillStyle = highlight ? redColor : whiteColor;
                    }

                    ctx.textBaseline = 'middle';
                    ctx.fillText(value, xPos, hudYPos + (hudHeight/2) - 15);
                    ctx.shadowBlur = 0;
                    
                    // Label
                    ctx.font = `bold ${isSquare?24:26}px ${fontPrimary}`;
                    if (theme === 'brutal') {
                        ctx.fillStyle = 'rgba(0,0,0,0.6)';
                    } else {
                        ctx.fillStyle = '#94a3b8';
                    }
                    ctx.fillText(label, xPos, hudYPos + (hudHeight/2) + 55);
                };
                
                const colWidth = hudWidth / 3;
                drawStat('WIN RATE', `${stats.winRate}%`, hudMarginX + (colWidth * 0.5), false);
                drawStat('WINS', stats.wins.toString(), hudMarginX + (colWidth * 1.5), true);
                drawStat('LEG DIFF', (stats.legDiff > 0 ? '+' : '') + stats.legDiff, hudMarginX + (colWidth * 2.5), false);
             } else {
                 // Award Stat Focus
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // Stat Value
                const fontStyle = (theme === 'classic' || theme === 'shard') ? 'italic' : '';
                ctx.font = `${fontStyle} 900 ${isSquare ? 150 : 200}px ${fontPrimary}`;
                ctx.fillStyle = whiteColor;
                
                if(theme === 'shard') { 
                    ctx.shadowColor = redColor; ctx.shadowBlur = 40; 
                }
                if(theme === 'classic') {
                    ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 30;
                    ctx.fillStyle = '#fbbf24';
                }
                
                ctx.fillText(data.stat, centerX, hudY + (hudHeight/2));
                ctx.shadowBlur = 0;
                
                // Stat Label
                ctx.font = `bold ${isSquare ? 40 : 50}px ${fontPrimary}`;
                ctx.fillStyle = (theme === 'shard' || theme === 'brutal') ? redColor : whiteColor;
                ctx.fillText(data.subStat.toUpperCase(), centerX, hudY + (hudHeight/2) + (isSquare?90:110));
             }
        }

        const dataUrl = canvas.toDataURL('image/png', 1.0);
        setPreviewUrl(dataUrl);
        setIsGenerating(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-90 backdrop-blur-md animate-fade-in" onClick={onClose}>
            
            {/* --- PREVIEW OVERLAY MODE --- */}
            {previewUrl ? (
                <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black animate-fade-in" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => onClose()} className="fixed top-6 right-6 z-[220] p-3 bg-slate-800 rounded-full text-slate-300 hover:text-white transition-colors hover:bg-slate-700 shadow-xl border border-slate-700">
                        <XCircleIcon className="w-8 h-8" />
                    </button>
                     <button onClick={() => setPreviewUrl(null)} className="fixed top-6 left-6 z-[220] px-4 py-2 bg-slate-800 rounded-full text-slate-300 hover:text-white transition-colors hover:bg-slate-700 shadow-xl text-sm font-bold border border-slate-700">
                        &larr; Zurück
                    </button>

                    <div className="relative w-full h-full flex items-center justify-center p-4">
                         <img src={previewUrl} alt="Generated Share Card" className="max-w-full max-h-[85vh] object-contain shadow-[0_0_50px_rgba(220,38,38,0.3)] rounded-lg border border-slate-800"/>
                    </div>

                    <div className="absolute bottom-10 px-6 py-3 bg-slate-900/90 backdrop-blur rounded-full border border-slate-700 text-center animate-slide-up shadow-2xl z-[210]">
                        <p className="text-white font-medium text-sm sm:text-base"><span className="md:hidden">Bild gedrückt halten & zu Fotos hinzufügen</span><span className="hidden md:inline">Rechtsklick & Bild speichern unter...</span></p>
                    </div>
                </div>
            ) : (
                /* --- CONFIGURATION MODE --- */
                <div className="relative bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-fade-in-down overflow-hidden max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                    <div className="p-6 border-b border-slate-700/80 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Share Card</h2>
                            <p className="mt-1 text-sm text-slate-400">Erstelle ein Bild für Social Media.</p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-white">
                            <XCircleIcon className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="p-6 space-y-6">
                        
                         {/* Theme Selection */}
                         <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">Style wählen</label>
                            <div className="grid grid-cols-3 gap-3">
                                {(Object.entries(THEMES) as [Theme, typeof THEMES[Theme]][]).map(([key, config]) => (
                                    <button
                                        key={key}
                                        onClick={() => setTheme(key)}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${theme === key ? 'border-white ring-2 ring-white/20 scale-105' : 'border-transparent opacity-60 hover:opacity-100 hover:border-slate-600'} ${config.bgClass}`}
                                    >
                                        <div className="mb-2 text-white">{config.icon}</div>
                                        <span className="text-xs font-bold text-white shadow-black drop-shadow-md">{config.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Format Selection */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-3">Format wählen</label>
                            <div className="grid grid-cols-3 gap-3">
                                {(Object.entries(FORMATS) as [AspectRatio, typeof FORMATS[AspectRatio]][]).map(([key, config]) => (
                                    <button
                                        key={key}
                                        onClick={() => setFormat(key)}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${format === key ? 'border-red-600 bg-red-600/10 text-white' : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'}`}
                                    >
                                        <div className="mb-2">{config.icon}</div>
                                        <span className="text-xs font-medium">{config.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Action Button */}
                        <button
                            onClick={draw}
                            disabled={isGenerating}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-lg shadow-lg shadow-red-900/30 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generiere...
                                </>
                            ) : (
                                <>
                                    <ShareIcon className="w-5 h-5" />
                                    Bild erstellen
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* Hidden Canvas for Drawing */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
    );
};
