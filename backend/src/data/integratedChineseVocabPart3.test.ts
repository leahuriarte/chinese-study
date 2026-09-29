import assert from 'node:assert/strict';
import test from 'node:test';
import { integratedChineseVocabPart3 } from './integratedChineseVocabPart3.js';

// Transcribed from the numbered vocabulary tables in Integrated Chinese 3,
// fourth edition. Keeping this manifest independent from the seed data makes a
// missing, extra, or misplaced lesson entry fail loudly.
const textbookVocabulary: Record<string, string[]> = {
  'IC3-L1': [
    '开学', '新生', '辆', '研究生', '出生', '弓', '长', '校外', '校内', '安全',
    '比较', '省钱', '自由', '不见得', '好处', '适应', '生活', '搬家', '帮忙',
    '哎', '拉', '张天明', '柯林',
  ],
  'IC3-L2': [
    '同屋', '摆', '被子', '毯子', '衣柜', '柜子', '挂', '门', '空', '空调',
    '栋', '旧', '恐怕', '日用品', '文具', '洗', '层', '台', '洗衣机', '干衣机',
    '马路', '一般', '真的', '着急', '餐馆儿', '地道', '过几天',
  ],
  'IC3-L3': [
    '正好', '门口', '留学生', '菜单', '鸡', '清蒸', '味道', '芥兰', '嫩', '香',
    '菠菜', '叫（菜）', '新鲜', '有机', '清淡', '咸', '油', '餐巾', '筷子',
    '开玩笑', '各', '口味', '比方说', '辣', '考虑', '主意',
  ],
  'IC3-L4': [
    '像', 'T恤衫', '毛衣', '牛仔裤', '无论', '需要', '卫生纸', '牙膏', '毛巾',
    '洗衣粉', '购物', '牌子', '价钱', '纯棉', '名牌', '时髦', '哎呀', '质量',
    '只好', '道理', '非…不可', '标准', '在乎', '同意',
  ],
  'IC3-L5': [
    '选', '门', '世界', '历史', '其他', '文章', '受不了', '轻松', '教授', '讨论',
    '意见', '碰见', '毕业', '学位', '化学', '经济', '系', '学分', '决定', '解决',
    '建议', '要么…，要么…', '工学院', '管理学院', '谈', '文学', '将来', '挣钱',
    '金融', '整天', '数字',
  ],
  'IC3-L6': [
    '心事', '吵架', '高中', '开朗', '迷', '演唱会', '爱好', '不同', '相处', '到底',
    '发生', '背景', '提', '心', '根本', '一干二净', '生气', '叫', '陪', '答应',
    '电影院', '分手', '原来', '马虎', '不停', '道歉', '态度', '说不定', '实际上',
    '丢三拉四', '钥匙', '交朋友',
  ],
  'IC3-L7': [
    '网络', '新闻', '资料', '游戏', '网站', '博客', '离开', '卡拉OK', '急忙', '下载',
    '软件', '结果', '杂志', '垃圾', '落伍', '可靠', '有用', '外卖', '衣食住行',
    '迟到', '老是', '害', '敢', '待', '屋子', '上瘾', '严重', '时代', '重要',
    '帮助', '翻译', '免费', '感觉',
  ],
  'IC3-L8': [
    '受到', '良好', '教育', '生', '存', '收入', '供', '压力', '大人', '减轻',
    '负担', '适合', '影响', '家庭', '取得', '经验', '零用钱', '奖学金', '交',
    '政府', '贷款', '农村', '工资', '低', '家教', '遛', '喂', '猫', '读书', '借',
  ],
  'IC3-L9': [
    '移民', '博士', '设计', '嫂子', '留学', '硕士', '结婚', '幸福', '厉害', '侄女',
    '小学', '安排', '钢琴', '画画儿', '抱怨', '尊重', '选择', '反对', '认为',
    '童年', '看法', '做法', '完全', '理解', '望子成龙',
  ],
  'IC3-L10': [
    '地理', '家乡', '路线', '了解', '一下子', '冰灯', '火车', '船', '风景', '河流',
    '大多', '流', '部', '高原', '山', '而', '平原', '海', '人口', '主要', '沙漠',
    '自然', '条件', '地形', '面积', '倍', '过节', '旅游', '景点', '到处',
    '人山人海', '挤', '短',
  ],
};

test('Volume 3 seed data exactly matches every textbook vocabulary table', () => {
  const actualByLesson: Record<string, string[]> = {};

  for (const item of integratedChineseVocabPart3) {
    const lessonTag = item.tags.find(tag => /^IC3-L\d+$/.test(tag));
    assert.ok(lessonTag, `${item.hanzi} is missing its Volume 3 lesson tag`);
    (actualByLesson[lessonTag] ??= []).push(item.hanzi);
  }

  assert.deepEqual(actualByLesson, textbookVocabulary);
  assert.equal(integratedChineseVocabPart3.length, 284);
});
