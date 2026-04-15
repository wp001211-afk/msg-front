<template>
    <div class="system-page multimedia-query-page"  style="padding: 20px;">
        <a-card :bordered="false" class="page-card multimedia-query-card">
            <div class="multimedia-tabs">
                <button v-for="tab in tabs" :key="tab.key" type="button" class="multimedia-tab"
                    :class="{ 'is-active': activeTab === tab.key }" @click="switchTab(tab.key)">
                    {{ tab.label }}
                </button>
            </div>

            <div class="multimedia-search-bar">
                <a-input v-model="draftKeyword" allow-clear class="multimedia-search-input"
                    placeholder="请输入查询条件，如藏品编号、藏品名称、文件名称，多个以空格隔开" @pressEnter="handleSearch" />
                <div class="multimedia-search-actions">
                    <a-popover placement="bottomRight" trigger="click" overlay-class-name="multimedia-history-popover">
                        <template slot="content">
                            <div class="history-panel">
                                <div class="history-panel__title">历史记录</div>
                                <div v-if="searchHistory.length" class="history-panel__list">
                                    <button v-for="item in searchHistory" :key="item" type="button"
                                        class="history-panel__item" @click="applyHistory(item)">
                                        {{ item }}
                                    </button>
                                </div>
                                <div v-else class="history-panel__empty">暂无历史记录</div>
                            </div>
                        </template>
                        <button type="button" class="history-link">历史记录</button>
                    </a-popover>
                    <a-button type="primary" class="amber-action" @click="handleSearch">查询</a-button>
                    <a-button @click="handleReset">重置</a-button>
                </div>
            </div>

            <div class="multimedia-toolbar">
                <div class="multimedia-toolbar__left">
                    <span class="toolbar-label">文件下载服务:</span>
                    <a-checkbox :checked="allVisibleSelected" :indeterminate="partiallySelected"
                        @change="toggleSelectAll">
                        全选
                    </a-checkbox>
                    <a-button type="primary" class="amber-action" size="small" @click="downloadSelected">下载</a-button>
                    <span class="toolbar-task">任务{{ downloadTasks }}</span>
                </div>

                <div class="multimedia-toolbar__right">
                    当前您的权限为：
                    <span class="permission-text">下载权限：{{ currentPermission.download }}</span>
                    <span class="permission-divider">，</span>
                    <span class="permission-text">预览权限：{{ currentPermission.preview }}</span>
                </div>
            </div>

            <div class="multimedia-gallery">
                <div v-if="visibleItems.length" class="multimedia-gallery__masonry">
                    <div v-for="item in visibleItems" :key="item.id" class="media-tile">
                        <div class="media-tile__check">
                            <a-checkbox :checked="isSelected(item.id)"
                                @change="toggleItem(item.id, $event.target.checked)" />
                        </div>

                        <div class="media-tile__thumb" :style="{ height: `${item.height}px` }">
                            <div class="media-tile__visual" :class="`is-${item.previewType}`">
                                <div class="media-tile__visual-mark">{{ item.previewMark }}</div>
                            </div>
                        </div>

                        <div class="media-tile__name">{{ item.fileName }}</div>
                    </div>
                </div>

                <div v-else class="multimedia-gallery__empty">
                    <a-empty description="暂无符合条件的多媒体资源" />
                </div>
            </div>

            <div class="multimedia-footer">共{{ visibleItems.length }}条</div>
        </a-card>
    </div>
</template>

<script>
const tabs = [
    { key: "image", label: "图片库", download: "原始版本(JPG)", preview: "原始版本(JPG)" },
    { key: "video", label: "视频库", download: "访问版本(MP4)", preview: "高清预览(MP4)" },
    // { key: "research", label: "研究论著", download: "原始版本(PDF)", preview: "阅读版本(PDF)" },
    { key: "audio", label: "音频库", download: "原始版本(WAV)", preview: "访问版本(MP3)" },
    // { key: "animation", label: "动画库", download: "访问版本(MP4)", preview: "访问版本(MP4)" },
    // { key: "3d", label: "3D文件库", download: "原始版本(OBJ)", preview: "访问版本(GLB)" },
    // { key: "publishing", label: "电子出版物库", download: "原始版本(EPUB)", preview: "阅读版本(EPUB)" },
    // { key: "other", label: "其他", download: "按附件权限", preview: "按附件权限" }
];

const mediaItems = [
    { id: "image-001", category: "image", fileName: "060-A-001.jpeg", collectionNo: "CP-240060", collectionName: "墨荷清趣图", previewType: "flower", previewMark: "墨荷", height: 132 },
    { id: "image-002", category: "image", fileName: "074-A-001.jpeg", collectionNo: "CP-240074", collectionName: "挂莲帆室匾额", previewType: "tablet", previewMark: "挂莲帆室", height: 108 },
    { id: "image-003", category: "image", fileName: "059-A-001.jpeg", collectionNo: "CP-240059", collectionName: "水墨花卉长卷", previewType: "painting", previewMark: "花卉", height: 190 },
    { id: "image-004", category: "image", fileName: "066-A-001.jpeg", collectionNo: "CP-240066", collectionName: "书法立轴", previewType: "calligraphy", previewMark: "书法", height: 212 },
    { id: "image-005", category: "image", fileName: "069-A-001.jpeg", collectionNo: "CP-240069", collectionName: "楹联拓片", previewType: "tablet", previewMark: "楹联", height: 314 },
    { id: "image-006", category: "image", fileName: "068-A-001.jpeg", collectionNo: "CP-240068", collectionName: "碑刻拓本", previewType: "tablet", previewMark: "碑刻", height: 306 },
    { id: "image-007", category: "image", fileName: "067-A-001.jpeg", collectionNo: "CP-240067", collectionName: "福字斗方", previewType: "seal", previewMark: "福", height: 168 },
    { id: "image-008", category: "image", fileName: "071-A-001.jpeg", collectionNo: "CP-240071", collectionName: "碑拓长幅", previewType: "tablet", previewMark: "出将", height: 352 },
    { id: "image-009", category: "image", fileName: "076-A-001.jpeg", collectionNo: "CP-240076", collectionName: "牛城心墨迹", previewType: "paper", previewMark: "牛城心", height: 170 },
    { id: "image-010", category: "image", fileName: "080-A-001.jpeg", collectionNo: "CP-240080", collectionName: "山水卷轴", previewType: "scroll", previewMark: "山水", height: 372 },
    { id: "image-011", category: "image", fileName: "083-A-001.jpeg", collectionNo: "CP-240083", collectionName: "碑帖拓片", previewType: "tablet", previewMark: "静发", height: 300 },
    { id: "image-012", category: "image", fileName: "088-A-001.jpeg", collectionNo: "CP-240088", collectionName: "墨迹题跋", previewType: "paper", previewMark: "题跋", height: 154 },
    { id: "video-001", category: "video", fileName: "museum-tour-01.mp4", collectionNo: "MV-001", collectionName: "馆藏巡礼视频", previewType: "video", previewMark: "播放", height: 154 },
    { id: "video-002", category: "video", fileName: "exhibition-opening.mp4", collectionNo: "MV-002", collectionName: "展览开幕影像", previewType: "video", previewMark: "4K", height: 192 },
    { id: "research-001", category: "research", fileName: "painting-study-2025.pdf", collectionNo: "RS-001", collectionName: "中国画创作研究", previewType: "document", previewMark: "PDF", height: 188 },
    { id: "research-002", category: "research", fileName: "calligraphy-notes.pdf", collectionNo: "RS-002", collectionName: "书法释文整理", previewType: "document", previewMark: "论著", height: 164 },
    { id: "audio-001", category: "audio", fileName: "oral-history-01.mp3", collectionNo: "AU-001", collectionName: "口述历史采访", previewType: "audio", previewMark: "音频", height: 156 },
    { id: "animation-001", category: "animation", fileName: "restoration-demo.mp4", collectionNo: "AN-001", collectionName: "修复工艺动画", previewType: "animation", previewMark: "动画", height: 164 },
    { id: "3d-001", category: "3d", fileName: "bronze-vessel.glb", collectionNo: "3D-001", collectionName: "青铜器三维模型", previewType: "three", previewMark: "3D", height: 174 },
    { id: "publishing-001", category: "publishing", fileName: "digital-catalogue.epub", collectionNo: "BK-001", collectionName: "馆藏数字图录", previewType: "book", previewMark: "EPUB", height: 198 },
    { id: "other-001", category: "other", fileName: "attachment-note.zip", collectionNo: "OT-001", collectionName: "补充资料压缩包", previewType: "archive", previewMark: "ZIP", height: 146 }
];

export default {
    name: "MultimediaQuery",
    data() {
        return {
            tabs,
            activeTab: "image",
            draftKeyword: "",
            keyword: "",
            selectedIds: [],
            downloadTasks: 0,
            searchHistory: ["CP-240069 拓片", "馆藏巡礼视频", "数字图录"],
            mediaItems
        };
    },
    computed: {
        visibleItems() {
            const tokens = this.keyword
                .split(/\s+/)
                .map((item) => item.trim())
                .filter(Boolean);

            return this.mediaItems.filter((item) => {
                if (item.category !== this.activeTab) {
                    return false;
                }

                if (!tokens.length) {
                    return true;
                }

                const haystack = [item.fileName, item.collectionNo, item.collectionName].join(" ").toLowerCase();
                return tokens.every((token) => haystack.includes(token.toLowerCase()));
            });
        },
        currentPermission() {
            return this.tabs.find((item) => item.key === this.activeTab) || this.tabs[0];
        },
        allVisibleSelected() {
            return this.visibleItems.length > 0 && this.visibleItems.every((item) => this.selectedIds.includes(item.id));
        },
        partiallySelected() {
            return this.visibleItems.some((item) => this.selectedIds.includes(item.id)) && !this.allVisibleSelected;
        }
    },
    methods: {
        switchTab(tabKey) {
            this.activeTab = tabKey;
            this.selectedIds = [];
        },
        handleSearch() {
            this.keyword = this.draftKeyword.trim();
            if (this.keyword) {
                this.searchHistory = [this.keyword].concat(this.searchHistory.filter((item) => item !== this.keyword)).slice(0, 8);
            }
        },
        handleReset() {
            this.draftKeyword = "";
            this.keyword = "";
            this.selectedIds = [];
        },
        applyHistory(keyword) {
            this.draftKeyword = keyword;
            this.keyword = keyword;
        },
        isSelected(id) {
            return this.selectedIds.includes(id);
        },
        toggleItem(id, checked) {
            if (checked) {
                this.selectedIds = Array.from(new Set(this.selectedIds.concat(id)));
            } else {
                this.selectedIds = this.selectedIds.filter((item) => item !== id);
            }
        },
        toggleSelectAll(event) {
            const checked = event.target.checked;
            if (checked) {
                this.selectedIds = Array.from(new Set(this.selectedIds.concat(this.visibleItems.map((item) => item.id))));
            } else {
                const visibleIds = this.visibleItems.map((item) => item.id);
                this.selectedIds = this.selectedIds.filter((item) => !visibleIds.includes(item));
            }
        },
        downloadSelected() {
            if (!this.selectedIds.length) {
                this.$message.warning("请先勾选需要下载的文件。");
                return;
            }

            this.downloadTasks = this.selectedIds.length;
            this.$message.success(`已加入 ${this.selectedIds.length} 个下载任务。`);
        }
    }
};
</script>

<style scoped>
.multimedia-query-page {
    min-height: calc(100vh - 164px);
}

.multimedia-query-card {
    flex: 1 1 auto;
    min-height: calc(100vh - 164px);
}

.multimedia-query-card.ant-card>.ant-card-body {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 0;
}

.multimedia-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px 14px 0;
    border-bottom: 1px solid #edf2f8;
}

.multimedia-tab {
    min-width: 112px;
    height: 48px;
    padding: 0 18px;
    border: 1px solid #e2eaf4;
    border-bottom: 0;
    border-radius: 6px 6px 0 0;
    background: linear-gradient(180deg, #fbfdff 0%, #f5f8fd 100%);
    color: #31435c;
    font-size: 15px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.multimedia-tab.is-active {
    background: #ffffff;
    color: #17375e;
    box-shadow: inset 0 2px 0 rgba(250, 140, 22, 0.7);
}

.multimedia-search-bar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 14px;
    align-items: center;
    padding: 14px;
}

.multimedia-search-actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.history-link {
    border: 0;
    background: transparent;
    color: #fa8c16;
    font-size: 13px;
    cursor: pointer;
}

.history-link:hover {
    color: #d46b08;
}

.history-panel {
    width: 240px;
}

.history-panel__title {
    margin-bottom: 10px;
    font-weight: 700;
    color: #17375e;
}

.history-panel__list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.history-panel__item {
    padding: 6px 10px;
    border: 1px solid #e2eaf4;
    border-radius: 999px;
    background: #f8fbff;
    color: #31435c;
    cursor: pointer;
}

.history-panel__empty {
    color: #73849a;
    font-size: 13px;
}

.multimedia-toolbar {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: center;
    padding: 0 14px 12px;
}

.multimedia-toolbar__left,
.multimedia-toolbar__right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.toolbar-label {
    color: #17375e;
    font-weight: 700;
}

.toolbar-task {
    color: #ff4d4f;
    font-weight: 700;
}

.permission-text {
    color: #1ab57f;
    font-weight: 600;
}

.permission-divider {
    color: #73849a;
}

.multimedia-gallery {
    flex: 1 1 auto;
    min-height: 0;
    padding: 0 14px;
}

.multimedia-gallery__masonry {
    column-gap: 18px;
    columns: 7 180px;
}

.media-tile {
    break-inside: avoid;
    margin-bottom: 18px;
}

.media-tile__check {
    margin-bottom: 6px;
}

.media-tile__thumb {
    display: flex;
    align-items: stretch;
    justify-content: stretch;
    border: 1px solid #e6edf6;
    border-radius: 4px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 8px 20px rgba(31, 45, 61, 0.05);
}

.media-tile__visual {
    position: relative;
    width: 100%;
    overflow: hidden;
}

.media-tile__visual::before,
.media-tile__visual::after {
    content: "";
    position: absolute;
    inset: 0;
}

.media-tile__visual-mark {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: 2;
    color: rgba(20, 32, 48, 0.72);
    font-weight: 700;
    letter-spacing: 0.08em;
}

.media-tile__visual.is-flower {
    background: linear-gradient(135deg, #e7eadf 0%, #d3d7c8 100%);
}

.media-tile__visual.is-flower::before {
    inset: 14px 24px 18px 18px;
    background:
        radial-gradient(circle at 20% 18%, rgba(122, 68, 128, 0.55) 0, rgba(122, 68, 128, 0.55) 6px, transparent 7px),
        radial-gradient(circle at 44% 28%, rgba(86, 120, 64, 0.45) 0, rgba(86, 120, 64, 0.45) 12px, transparent 13px),
        radial-gradient(circle at 70% 26%, rgba(102, 70, 132, 0.5) 0, rgba(102, 70, 132, 0.5) 7px, transparent 8px),
        linear-gradient(120deg, transparent 0 48%, rgba(44, 63, 38, 0.55) 49% 51%, transparent 52%);
}

.media-tile__visual.is-painting {
    background: linear-gradient(180deg, #ede9df 0%, #d6cfbf 100%);
}

.media-tile__visual.is-painting::before {
    inset: 10px 18px;
    background:
        radial-gradient(circle at 40% 22%, rgba(60, 72, 48, 0.5) 0, rgba(60, 72, 48, 0.5) 10px, transparent 11px),
        linear-gradient(110deg, transparent 0 44%, rgba(42, 48, 35, 0.62) 45% 47%, transparent 48%),
        linear-gradient(160deg, transparent 0 62%, rgba(32, 40, 28, 0.48) 63% 65%, transparent 66%);
}

.media-tile__visual.is-calligraphy {
    background: linear-gradient(180deg, #efe8d8 0%, #d9ceb7 100%);
}

.media-tile__visual.is-calligraphy::before {
    inset: 10px 16px;
    background:
        repeating-linear-gradient(90deg, transparent 0 46px, rgba(123, 98, 75, 0.1) 46px 47px),
        repeating-linear-gradient(180deg, transparent 0 28px, rgba(123, 98, 75, 0.08) 28px 29px),
        linear-gradient(90deg, transparent 0 10%, rgba(45, 30, 18, 0.76) 10% 14%, transparent 14% 24%, rgba(45, 30, 18, 0.72) 24% 28%, transparent 28% 44%, rgba(45, 30, 18, 0.66) 44% 47%, transparent 47%);
}

.media-tile__visual.is-tablet {
    background: linear-gradient(180deg, #4d4d4d 0%, #202020 100%);
}

.media-tile__visual.is-tablet::before {
    inset: 10px 16px;
    background:
        linear-gradient(90deg, transparent 0 14%, rgba(242, 242, 238, 0.88) 14% 18%, transparent 18% 30%, rgba(242, 242, 238, 0.92) 30% 34%, transparent 34% 52%, rgba(242, 242, 238, 0.78) 52% 56%, transparent 56% 72%, rgba(242, 242, 238, 0.82) 72% 75%, transparent 75%),
        repeating-linear-gradient(180deg, transparent 0 20px, rgba(255, 255, 255, 0.06) 20px 22px);
}

.media-tile__visual.is-seal {
    background: linear-gradient(180deg, #f0ece4 0%, #e6ded2 100%);
}

.media-tile__visual.is-seal::before {
    inset: 18px;
    border-radius: 4px;
    background: #db5b27;
    transform: rotate(45deg);
}

.media-tile__visual.is-seal .media-tile__visual-mark {
    left: 0;
    right: 0;
    top: 50%;
    bottom: auto;
    transform: translateY(-50%);
    text-align: center;
    color: rgba(28, 22, 16, 0.82);
    font-size: 34px;
    letter-spacing: 0.2em;
}

.media-tile__visual.is-paper {
    background: linear-gradient(180deg, #f0ede3 0%, #e1dacb 100%);
}

.media-tile__visual.is-paper::before {
    inset: 10px 14px;
    background:
        linear-gradient(90deg, transparent 0 30%, rgba(60, 48, 32, 0.6) 30% 31%, transparent 31%),
        linear-gradient(180deg, transparent 0 18%, rgba(65, 50, 32, 0.54) 18% 19%, transparent 19% 40%, rgba(65, 50, 32, 0.5) 40% 41%, transparent 41%);
}

.media-tile__visual.is-scroll {
    background: linear-gradient(180deg, #efe9dd 0%, #ddd3c4 100%);
}

.media-tile__visual.is-scroll::before {
    inset: 8px 18px;
    background:
        linear-gradient(160deg, transparent 0 34%, rgba(66, 71, 54, 0.62) 35% 37%, transparent 38%),
        linear-gradient(180deg, rgba(66, 71, 54, 0.12) 0%, rgba(66, 71, 54, 0.04) 100%);
}

.media-tile__visual.is-video {
    background: linear-gradient(135deg, #243b64 0%, #0e1524 100%);
}

.media-tile__visual.is-video::before {
    inset: 0;
    background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0)),
        radial-gradient(circle at center, rgba(255, 255, 255, 0.22) 0 28px, transparent 29px);
}

.media-tile__visual.is-video::after {
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    transform: translate(-36%, -50%);
    border-top: 18px solid transparent;
    border-bottom: 18px solid transparent;
    border-left: 30px solid rgba(255, 255, 255, 0.88);
}

.media-tile__visual.is-document {
    background: linear-gradient(180deg, #f5f7fb 0%, #e4eaf4 100%);
}

.media-tile__visual.is-document::before {
    inset: 16px 22px;
    border-radius: 8px;
    background:
        linear-gradient(180deg, #fff 0%, #f4f7fb 100%);
    box-shadow: 0 8px 20px rgba(31, 45, 61, 0.08);
}

.media-tile__visual.is-document::after {
    inset: 34px 38px auto 38px;
    height: 54px;
    background:
        repeating-linear-gradient(180deg, rgba(65, 82, 110, 0.18) 0 6px, transparent 6px 14px);
}

.media-tile__visual.is-audio {
    background: linear-gradient(135deg, #0f4f6d 0%, #13334f 100%);
}

.media-tile__visual.is-audio::before {
    inset: 24px 18px;
    background:
        repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.86) 0 6px, transparent 6px 16px);
    clip-path: polygon(0 70%, 10% 45%, 20% 75%, 30% 30%, 40% 60%, 50% 20%, 60% 68%, 70% 35%, 80% 58%, 90% 42%, 100% 65%, 100% 100%, 0 100%);
}

.media-tile__visual.is-animation {
    background: linear-gradient(135deg, #ffbe7a 0%, #ff8a5b 100%);
}

.media-tile__visual.is-animation::before {
    inset: 18px;
    background:
        radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.26) 0 24px, transparent 25px),
        radial-gradient(circle at 68% 64%, rgba(255, 255, 255, 0.18) 0 30px, transparent 31px);
}

.media-tile__visual.is-three {
    background: linear-gradient(135deg, #5443e6 0%, #281f77 100%);
}

.media-tile__visual.is-three::before {
    inset: 18px;
    background:
        linear-gradient(45deg, transparent 0 48%, rgba(255, 255, 255, 0.76) 49% 51%, transparent 52%),
        linear-gradient(-45deg, transparent 0 48%, rgba(255, 255, 255, 0.36) 49% 51%, transparent 52%);
}

.media-tile__visual.is-book {
    background: linear-gradient(135deg, #28445f 0%, #163247 100%);
}

.media-tile__visual.is-book::before {
    inset: 16px 22px;
    border-radius: 8px;
    background:
        linear-gradient(90deg, rgba(255, 255, 255, 0.15) 0 16%, rgba(255, 255, 255, 0.02) 16% 100%);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}

.media-tile__visual.is-archive {
    background: linear-gradient(135deg, #6e7a8f 0%, #394253 100%);
}

.media-tile__visual.is-archive::before {
    inset: 20px;
    border-radius: 6px;
    background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0 14px, transparent 14px),
        linear-gradient(180deg, transparent 0 28px, rgba(255, 255, 255, 0.2) 28px 46px, transparent 46px);
}

.media-tile__name {
    margin-top: 8px;
    color: #5a6780;
    font-size: 13px;
    text-align: center;
    word-break: break-all;
}

.multimedia-gallery__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 420px;
}

.multimedia-footer {
    padding: 4px 14px 16px;
    color: #fa8c16;
    font-size: 14px;
}

@media (max-width: 1440px) {
    .multimedia-tabs {
        gap: 10px;
    }

    .multimedia-tab {
        min-width: 96px;
        padding: 0 14px;
    }

    .multimedia-gallery__masonry {
        columns: 5 180px;
    }
}

@media (max-width: 1080px) {

    .multimedia-search-bar,
    .multimedia-toolbar {
        grid-template-columns: 1fr;
        display: grid;
    }

    .multimedia-search-actions,
    .multimedia-toolbar__left,
    .multimedia-toolbar__right {
        justify-content: flex-start;
    }

    .multimedia-gallery__masonry {
        columns: 4 160px;
    }
}

@media (max-width: 768px) {
    .multimedia-tabs {
        padding: 12px 12px 0;
    }

    .multimedia-search-bar,
    .multimedia-toolbar,
    .multimedia-gallery,
    .multimedia-footer {
        padding-left: 12px;
        padding-right: 12px;
    }

    .multimedia-gallery__masonry {
        columns: 2 140px;
    }
}
</style>