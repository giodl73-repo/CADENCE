function ax = plot_cadence(filename, maxGap)
% Plot the CADENCE timeline TSV. MATLAB R2020b or later.
% Years before 1950 increase to the left. Each row keeps its own interval.
if nargin < 2, maxGap = 35; end
validateattributes(maxGap, {'numeric'}, {'scalar','nonnegative','finite'})
opts = detectImportOptions(filename,'FileType','text','Delimiter','\t','Encoding','UTF-8');
opts = setvartype(opts,opts.VariableNames,'string');
T = readtable(filename,opts);
names = unique(T.series,'stable');
figure;
panel = tiledlayout(numel(names),1,'TileSpacing','compact');
ax = gobjects(numel(names),1);
for k = 1:numel(names)
    R = T(T.series == names(k),:);
    lo = str2double(R.younger_bp);
    hi = str2double(R.older_bp);
    v = str2double(R.value);
    [~, order] = sortrows([hi,lo],[-1 -2]);
    ax(k) = nexttile(panel);
    hold(ax(k),'on')
    for j = 1:numel(order)
        i = order(j);
        if isnan(v(i))
            xline(lo(i),'--');
            if hi(i)>lo(i), xline(hi(i),'--'); end
            continue
        end
        plot([lo(i) hi(i)],[v(i) v(i)],'o-','Color',[0 .38 .5]);
        if j>1
            p = order(j-1);
            gap = lo(p) - hi(i);
            if lo(i)==hi(i) && lo(p)==hi(p) && gap>0 && gap<=maxGap && isfinite(v(p))
                plot(lo([p i]),v([p i]),'-','Color',[0 .38 .5]);
            end
        end
    end
    ylabel(names(k)+" ("+R.unit(1)+")",'Interpreter','none')
    ax(k).XDir = 'reverse';
    if mod(k,2)==0, ax(k).YAxisLocation = 'right'; end
    grid on
end
linkaxes(ax,'x');
xlabel(panel,'Calendar years BP (1950)');
end
